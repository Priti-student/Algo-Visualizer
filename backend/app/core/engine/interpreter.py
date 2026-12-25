from __future__ import annotations

import copy
import math
from dataclasses import dataclass
from typing import Any, Dict, List, Optional

from app.core.pseudocode.parser import parse_pseudocode


class ExecutionError(Exception):
    def __init__(self, message: str, line: int = 1, code: str = "RUNTIME_ERROR"):
        super().__init__(message)
        self.message = message
        self.line = line
        self.code = code


class _BreakSignal(Exception):
    pass


class _ContinueSignal(Exception):
    pass


class _ReturnSignal(Exception):
    def __init__(self, value: Any):
        self.value = value


@dataclass
class Frame:
    name: str
    locals: Dict[str, Any]
    line: int = 1


class ExecutionEngine:
    def __init__(
        self,
        max_steps: int = 500,
        max_recursion_depth: int = 64,
    ):
        self.max_steps = max(10, min(5000, max_steps))
        self.max_recursion_depth = max(4, min(256, max_recursion_depth))
        self.functions: Dict[str, Dict[str, Any]] = {}
        self.globals: Dict[str, Any] = {}
        self.call_stack: List[Frame] = []
        self.events: List[Dict[str, Any]] = []
        self.output: List[str] = []
        self.comparisons: int = 0
        self.swaps: int = 0
        self.step_count: int = 0
        self.primary_array_name: Optional[str] = None

    def _current_env(self) -> Dict[str, Any]:
        return self.call_stack[-1].locals if self.call_stack else self.globals

    def _get_var(self, name: str, line: int) -> Any:
        if self.call_stack and name in self.call_stack[-1].locals:
            return self.call_stack[-1].locals[name]
        if name in self.globals:
            return self.globals[name]
        raise ExecutionError(f"Undefined variable '{name}'.", line, "UNDEFINED_VARIABLE")

    def _set_var(self, name: str, value: Any, declare_local: bool = False) -> None:
        if declare_local and self.call_stack:
            self.call_stack[-1].locals[name] = value
        elif self.call_stack and name in self.call_stack[-1].locals:
            self.call_stack[-1].locals[name] = value
        elif name in self.globals:
            self.globals[name] = value
        elif self.call_stack:
            self.call_stack[-1].locals[name] = value
        else:
            self.globals[name] = value

        if self.primary_array_name is None and isinstance(value, list):
            self.primary_array_name = name

    def _snapshot_array(self) -> List[Any]:
        if self.primary_array_name:
            if self.call_stack and self.primary_array_name in self.call_stack[-1].locals:
                val = self.call_stack[-1].locals[self.primary_array_name]
                if isinstance(val, list):
                    return copy.deepcopy(val)
            if self.primary_array_name in self.globals:
                val = self.globals[self.primary_array_name]
                if isinstance(val, list):
                    return copy.deepcopy(val)
        for frame in reversed(self.call_stack):
            for val in frame.locals.values():
                if isinstance(val, list):
                    return copy.deepcopy(val)
        for val in self.globals.values():
            if isinstance(val, list):
                return copy.deepcopy(val)
        return []

    def _snapshot_variables(self) -> Dict[str, Any]:
        env: Dict[str, Any] = {}
        for k, v in self.globals.items():
            if isinstance(v, (int, float, str, bool, type(None), list, dict)):
                env[k] = copy.deepcopy(v)
        if self.call_stack:
            for k, v in self.call_stack[-1].locals.items():
                if isinstance(v, (int, float, str, bool, type(None), list, dict)):
                    env[k] = copy.deepcopy(v)
        return env

    def _emit(
        self,
        event_type: str,
        message: str,
        line: int = 1,
        indices: Optional[List[int]] = None,
        comparing: Optional[List[int]] = None,
        swapping: Optional[List[int]] = None,
        pivot: Optional[int] = None,
        found: Optional[int] = None,
        meta: Optional[Dict[str, Any]] = None,
    ) -> None:
        self.step_count += 1
        if self.step_count > self.max_steps:
            raise ExecutionError(
                f"Execution limit exceeded ({self.max_steps} steps). Possible infinite loop.",
                line,
                "STEP_LIMIT_EXCEEDED",
            )
        self.events.append(
            {
                "step": self.step_count,
                "event": event_type,
                "line": line,
                "message": message,
                "indices": indices or [],
                "comparing": comparing or [],
                "swapping": swapping or [],
                "pivot": pivot,
                "found": found,
                "array": self._snapshot_array(),
                "variables": self._snapshot_variables(),
                "callStack": [f.name for f in self.call_stack],
                "comparisons": self.comparisons,
                "swaps": self.swaps,
                "meta": meta or {},
            }
        )

    def run(
        self,
        ast: Dict[str, Any],
        inputs: Optional[Dict[str, Any]] = None,
        entry_function: Optional[str] = None,
    ) -> Dict[str, Any]:
        self.functions = {}
        self.globals = {}
        self.call_stack = []
        self.events = []
        self.output = []
        self.comparisons = 0
        self.swaps = 0
        self.step_count = 0
        self.primary_array_name = None

        provided_inputs = copy.deepcopy(inputs or {})
        for k, v in provided_inputs.items():
            self._set_var(k, v)

        body = ast.get("body", [])
        top_level_stmts: List[Dict[str, Any]] = []
        for node in body:
            if node.get("type") == "FunctionDeclaration":
                self.functions[node["name"]] = node
            else:
                top_level_stmts.append(node)

        result_value: Any = None
        error_obj: Optional[Dict[str, Any]] = None

        try:
            self._emit("START", "Execution engine initialized.", 1)

            for stmt in top_level_stmts:
                self._exec_stmt(stmt)

            # Auto-invoke entry function if no top-level statements ran and a function exists
            target_fn = entry_function
            if target_fn is None and not top_level_stmts and self.functions:
                target_fn = next(iter(self.functions.keys()))

            if target_fn and target_fn in self.functions:
                fn_node = self.functions[target_fn]
                call_args: List[Any] = []
                for p in fn_node.get("params", []):
                    if p in self.globals:
                        call_args.append(self.globals[p])
                    elif p in provided_inputs:
                        val = copy.deepcopy(provided_inputs[p])
                        self.globals[p] = val
                        call_args.append(val)
                    elif p.lower() in ("a", "arr", "array", "items", "nums"):
                        arr_ref = self.globals.get("A", self.globals.get("arr", []))
                        call_args.append(arr_ref)
                    elif p.lower() == "low":
                        call_args.append(0)
                    elif p.lower() == "high":
                        arr_val = self._snapshot_array()
                        call_args.append(max(0, len(arr_val) - 1))
                    else:
                        call_args.append(provided_inputs.get("target", 0))
                result_value = self._call_user_function(fn_node, call_args, fn_node.get("line", 1))

            self._emit(
                "DONE",
                f"Execution finished in {self.step_count} step(s).",
                1,
                meta={"returnValue": result_value},
            )
        except ExecutionError as exc:
            error_obj = {"code": exc.code, "message": exc.message, "line": exc.line}
        except _ReturnSignal as sig:
            result_value = sig.value

        return {
            "status": "error" if error_obj else "completed",
            "error": error_obj,
            "result": result_value,
            "events": self.events,
            "finalArray": self._snapshot_array(),
            "finalVariables": self._snapshot_variables(),
            "output": self.output,
            "stats": {
                "steps": self.step_count,
                "comparisons": self.comparisons,
                "swaps": self.swaps,
            },
        }

    def _exec_block(self, stmts: List[Dict[str, Any]]) -> None:
        for stmt in stmts:
            self._exec_stmt(stmt)

    def _exec_stmt(self, node: Dict[str, Any]) -> None:
        ntype = node.get("type")
        line = node.get("line", 1)

        if ntype == "VariableDeclaration":
            val = self._eval_expr(node.get("init"), line) if node.get("init") is not None else None
            self._set_var(node["name"], val, declare_local=True)
            self._emit("ASSIGN", f"Declared {node['name']} = {val}", line)
            return

        if ntype == "Assignment":
            value = self._eval_expr(node["value"], line)
            target = node["target"]
            if target["type"] == "Identifier":
                self._set_var(target["name"], value)
                self._emit("ASSIGN", f"{target['name']} := {value}", line)
            elif target["type"] == "IndexExpression":
                obj = self._eval_expr(target["object"], line)
                idx = self._eval_expr(target["index"], line)
                if not isinstance(obj, list):
                    raise ExecutionError("Indexed assignment requires an array/list.", line)
                idx_i = int(idx)
                if idx_i < 0 or idx_i >= len(obj):
                    raise ExecutionError(f"Array index {idx_i} out of bounds (len={len(obj)}).", line, "INDEX_OUT_OF_BOUNDS")
                obj[idx_i] = value
                self._emit("INSERT", f"Set index {idx_i} to {value}", line, indices=[idx_i], swapping=[idx_i])
            return

        if ntype == "SwapStatement":
            self._exec_swap(node["left"], node["right"], line)
            return

        if ntype == "IfStatement":
            cond = bool(self._eval_expr(node["condition"], line))
            if cond:
                self._exec_block(node.get("consequent", []))
            elif node.get("alternate"):
                self._exec_block(node["alternate"])
            return

        if ntype == "ForRangeLoop":
            var_name = node["variable"]
            start = int(self._eval_expr(node["start"], line))
            end = int(self._eval_expr(node["end"], line))
            direction = node.get("direction", "to")
            step = int(self._eval_expr(node["step"], line)) if node.get("step") is not None else 1
            if step == 0:
                raise ExecutionError("For loop step cannot be zero.", line)
            seq = range(start, end + 1, step) if direction == "to" else range(start, end - 1, -abs(step))
            for val in seq:
                self._set_var(var_name, val, declare_local=True)
                self._emit("TRAVERSE", f"Loop {var_name} = {val}", line, indices=[val] if isinstance(val, int) else [])
                try:
                    self._exec_block(node.get("body", []))
                except _BreakSignal:
                    break
                except _ContinueSignal:
                    continue
            return

        if ntype == "ForInLoop":
            var_name = node["variable"]
            iterable = self._eval_expr(node["iterable"], line)
            if not isinstance(iterable, (list, str, dict)):
                raise ExecutionError("for-in target is not iterable.", line)
            for idx, item in enumerate(iterable):
                self._set_var(var_name, item, declare_local=True)
                self._emit("TRAVERSE", f"Iterate {var_name} = {item}", line, indices=[idx])
                try:
                    self._exec_block(node.get("body", []))
                except _BreakSignal:
                    break
                except _ContinueSignal:
                    continue
            return

        if ntype == "WhileLoop":
            while bool(self._eval_expr(node["condition"], line)):
                try:
                    self._exec_block(node.get("body", []))
                except _BreakSignal:
                    break
                except _ContinueSignal:
                    continue
            return

        if ntype == "ReturnStatement":
            val = self._eval_expr(node.get("value"), line) if node.get("value") is not None else None
            self._emit("RETURN", f"Returned {val}", line)
            raise _ReturnSignal(val)

        if ntype == "BreakStatement":
            raise _BreakSignal()

        if ntype == "ContinueStatement":
            raise _ContinueSignal()

        if ntype == "ExpressionStatement":
            self._eval_expr(node.get("expression"), line)
            return

    def _exec_swap(self, left: Dict[str, Any], right: Dict[str, Any], line: int) -> None:
        if left["type"] == "IndexExpression" and right["type"] == "IndexExpression":
            l_obj = self._eval_expr(left["object"], line)
            l_idx = int(self._eval_expr(left["index"], line))
            r_obj = self._eval_expr(right["object"], line)
            r_idx = int(self._eval_expr(right["index"], line))
            if not isinstance(l_obj, list) or not isinstance(r_obj, list):
                raise ExecutionError("swap() requires array elements.", line)
            if l_idx < 0 or l_idx >= len(l_obj) or r_idx < 0 or r_idx >= len(r_obj):
                raise ExecutionError("swap() index out of bounds.", line, "INDEX_OUT_OF_BOUNDS")
            l_obj[l_idx], r_obj[r_idx] = r_obj[r_idx], l_obj[l_idx]
            self.swaps += 1
            self._emit(
                "SWAP",
                f"Swapped index {l_idx} ({r_obj[r_idx]}) and {r_idx} ({l_obj[l_idx]})",
                line,
                indices=[l_idx, r_idx],
                swapping=[l_idx, r_idx],
            )
            return
        if left["type"] == "Identifier" and right["type"] == "Identifier":
            lv = self._get_var(left["name"], line)
            rv = self._get_var(right["name"], line)
            self._set_var(left["name"], rv)
            self._set_var(right["name"], lv)
            self.swaps += 1
            self._emit("SWAP", f"Swapped {left['name']} and {right['name']}", line)
            return
        raise ExecutionError("Invalid arguments to swap().", line)

    def _call_user_function(self, fn_node: Dict[str, Any], args: List[Any], line: int) -> Any:
        if len(self.call_stack) >= self.max_recursion_depth:
            raise ExecutionError(
                f"Maximum recursion depth ({self.max_recursion_depth}) exceeded.",
                line,
                "RECURSION_LIMIT_EXCEEDED",
            )
        params = fn_node.get("params", [])
        if len(args) != len(params):
            raise ExecutionError(
                f"Function '{fn_node['name']}' expects {len(params)} argument(s), got {len(args)}.",
                line,
                "ARITY_MISMATCH",
            )
        frame = Frame(name=fn_node["name"], locals=dict(zip(params, args)), line=line)
        self.call_stack.append(frame)
        self._emit("CALL", f"Calling {fn_node['name']}({', '.join(map(str, args))})", line)
        try:
            self._exec_block(fn_node.get("body", []))
            return None
        except _ReturnSignal as sig:
            return sig.value
        finally:
            self.call_stack.pop()

    def _eval_expr(self, node: Optional[Dict[str, Any]], line: int = 1) -> Any:
        if node is None:
            return None
        ntype = node.get("type")
        nline = node.get("line", line)

        if ntype == "Literal":
            return node.get("value")

        if ntype == "Identifier":
            return self._get_var(node["name"], nline)

        if ntype == "ArrayLiteral":
            return [self._eval_expr(el, nline) for el in node.get("elements", [])]

        if ntype == "UnaryExpression":
            op = node["operator"]
            val = self._eval_expr(node["operand"], nline)
            if op == "-":
                return -val
            if op in ("!", "not"):
                return not bool(val)
            raise ExecutionError(f"Unsupported unary operator '{op}'.", nline)

        if ntype == "BinaryExpression":
            op = node["operator"]
            if op == "and":
                return bool(self._eval_expr(node["left"], nline)) and bool(self._eval_expr(node["right"], nline))
            if op == "or":
                return bool(self._eval_expr(node["left"], nline)) or bool(self._eval_expr(node["right"], nline))

            left = self._eval_expr(node["left"], nline)
            right = self._eval_expr(node["right"], nline)

            if op in ("<", "<=", ">", ">=", "==", "!="):
                self.comparisons += 1
                cmp_indices: List[int] = []
                for side in (node["left"], node["right"]):
                    if side.get("type") == "IndexExpression":
                        idx_val = self._eval_expr(side["index"], nline)
                        if isinstance(idx_val, int):
                            cmp_indices.append(idx_val)
                self._emit(
                    "COMPARE",
                    f"Compare {left} {op} {right}",
                    nline,
                    indices=cmp_indices,
                    comparing=cmp_indices,
                )
                if op == "<":
                    return left < right
                if op == "<=":
                    return left <= right
                if op == ">":
                    return left > right
                if op == ">=":
                    return left >= right
                if op == "==":
                    return left == right
                return left != right

            if op == "+":
                return left + right
            if op == "-":
                return left - right
            if op == "*":
                return left * right
            if op == "/":
                if right == 0:
                    raise ExecutionError("Division by zero.", nline, "DIVISION_BY_ZERO")
                return left / right
            if op == "%":
                if right == 0:
                    raise ExecutionError("Modulo by zero.", nline, "DIVISION_BY_ZERO")
                return left % right
            raise ExecutionError(f"Unsupported binary operator '{op}'.", nline)

        if ntype == "IndexExpression":
            obj = self._eval_expr(node["object"], nline)
            idx = self._eval_expr(node["index"], nline)
            if isinstance(obj, list):
                idx_i = int(idx)
                if idx_i < 0 or idx_i >= len(obj):
                    raise ExecutionError(f"Array index {idx_i} out of bounds.", nline, "INDEX_OUT_OF_BOUNDS")
                return obj[idx_i]
            if isinstance(obj, dict):
                return obj.get(idx)
            raise ExecutionError("Object is not indexable.", nline)

        if ntype == "CallExpression":
            callee = node["callee"]
            if callee.get("type") != "Identifier":
                raise ExecutionError("Only named function calls are supported.", nline)
            fname = callee["name"]
            raw_args = node.get("arguments", [])

            if fname == "swap" and len(raw_args) == 2:
                self._exec_swap(raw_args[0], raw_args[1], nline)
                return None

            args = [self._eval_expr(a, nline) for a in raw_args]

            if fname in self.functions:
                return self._call_user_function(self.functions[fname], args, nline)

            # Built-in functions & data structure operations
            if fname in ("length", "len"):
                return len(args[0]) if args else 0
            if fname == "floor":
                return math.floor(args[0])
            if fname == "ceil":
                return math.ceil(args[0])
            if fname == "abs":
                return abs(args[0])
            if fname == "min":
                return min(args) if len(args) > 1 else min(args[0])
            if fname == "max":
                return max(args) if len(args) > 1 else max(args[0])
            if fname in ("push", "append"):
                arr, val = args[0], args[1]
                arr.append(val)
                self._emit("PUSH", f"Pushed {val}", nline, indices=[len(arr) - 1])
                return len(arr)
            if fname == "pop":
                arr = args[0]
                if not arr:
                    raise ExecutionError("Cannot pop from empty structure.", nline)
                val = arr.pop()
                self._emit("POP", f"Popped {val}", nline)
                return val
            if fname == "insert":
                arr, idx, val = args[0], int(args[1]), args[2]
                arr.insert(idx, val)
                self._emit("INSERT", f"Inserted {val} at index {idx}", nline, indices=[idx])
                return arr
            if fname == "delete":
                arr, idx = args[0], int(args[1])
                removed = arr.pop(idx)
                self._emit("DELETE", f"Deleted {removed} from index {idx}", nline, indices=[idx])
                return removed
            if fname == "print":
                text = " ".join(str(a) for a in args)
                self.output.append(text)
                self._emit("OUTPUT", text, nline)
                return None

            raise ExecutionError(f"Unknown function '{fname}'.", nline, "UNKNOWN_FUNCTION")

        raise ExecutionError(f"Unsupported AST node type '{ntype}'.", nline)


def execute_pseudocode(
    code: str = "",
    ast: Optional[Dict[str, Any]] = None,
    inputs: Optional[Dict[str, Any]] = None,
    entry_function: Optional[str] = None,
    max_steps: int = 500,
    max_recursion_depth: int = 64,
) -> Dict[str, Any]:
    parsed_ast = ast
    if parsed_ast is None:
        parse_res = parse_pseudocode(code)
        if not parse_res["valid"]:
            return {
                "status": "error",
                "error": {
                    "code": "PARSE_ERROR",
                    "message": "Algorithm has syntax or semantic errors.",
                    "diagnostics": parse_res["diagnostics"],
                },
                "result": None,
                "events": [],
                "finalArray": [],
                "finalVariables": {},
                "output": [],
                "stats": {"steps": 0, "comparisons": 0, "swaps": 0},
            }
        parsed_ast = parse_res["ast"]

    engine = ExecutionEngine(
        max_steps=max_steps,
        max_recursion_depth=max_recursion_depth,
    )
    return engine.run(parsed_ast, inputs=inputs, entry_function=entry_function)
