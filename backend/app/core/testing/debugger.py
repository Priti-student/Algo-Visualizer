from __future__ import annotations

from typing import Any, Dict, List, Optional

from app.core.engine.interpreter import execute_pseudocode
from app.core.pseudocode.parser import parse_pseudocode


def analyze_complexity(ast: Dict[str, Any]) -> Dict[str, Any]:
    max_loop_depth = 0
    has_recursion = False
    has_halving_loop = False
    declared_fns = {
        n["name"] for n in ast.get("body", []) if n.get("type") == "FunctionDeclaration"
    }
    has_array_alloc = False
    boundary_warnings: List[str] = []

    def walk(node: Any, depth: int, current_fn: Optional[str]) -> None:
        nonlocal max_loop_depth, has_recursion, has_halving_loop, has_array_alloc
        if not isinstance(node, dict):
            return
        ntype = node.get("type")

        if ntype == "FunctionDeclaration":
            fname = node["name"]
            for stmt in node.get("body", []):
                walk(stmt, 0, fname)
            return

        if ntype in ("ForRangeLoop", "ForInLoop", "WhileLoop"):
            ndepth = depth + 1
            if ndepth > max_loop_depth:
                max_loop_depth = ndepth
            if ntype == "WhileLoop":
                # Heuristic: halving pattern (lo/hi or / 2) suggests logarithmic time
                cond_str = str(node.get("condition", ""))
                body_str = str(node.get("body", []))
                if "floor" in body_str or "'/'" in body_str or "mid" in body_str:
                    if "lo" in cond_str or "left" in cond_str or "low" in cond_str:
                        has_halving_loop = True
            for stmt in node.get("body", []):
                walk(stmt, ndepth, current_fn)
            return

        if ntype == "CallExpression":
            callee = node.get("callee", {})
            if callee.get("type") == "Identifier" and callee.get("name") == current_fn:
                has_recursion = True
            for arg in node.get("arguments", []):
                walk(arg, depth, current_fn)
            return

        if ntype == "ArrayLiteral" and len(node.get("elements", [])) > 0:
            has_array_alloc = True

        for v in node.values():
            if isinstance(v, list):
                for item in v:
                    walk(item, depth, current_fn)
            elif isinstance(v, dict):
                walk(v, depth, current_fn)

    for stmt in ast.get("body", []):
        walk(stmt, 0, None)

    if max_loop_depth == 0 and not has_recursion:
        time_c = "O(1)"
    elif has_halving_loop and max_loop_depth == 1:
        time_c = "O(log n)"
    elif has_recursion and max_loop_depth == 0:
        time_c = "O(n) or O(n log n)"
    elif max_loop_depth == 1:
        time_c = "O(n)"
    elif max_loop_depth == 2:
        time_c = "O(n²)"
    else:
        time_c = f"O(n^{max_loop_depth})"

    if has_recursion:
        space_c = "O(log n) – O(n) call stack"
    elif has_array_alloc:
        space_c = "O(n)"
    else:
        space_c = "O(1)"

    raw_str = str(ast)
    if "IndexExpression" in raw_str and "length" not in raw_str and "len" not in raw_str:
        boundary_warnings.append(
            "Array indexing detected without explicit length() check — verify empty or short array boundaries."
        )
    if "WhileLoop" in raw_str:
        boundary_warnings.append(
            "While loop detected — ensure loop control variables strictly converge to prevent infinite loops."
        )
    if "'/'" in raw_str or "'%'" in raw_str:
        boundary_warnings.append(
            "Division/modulo detected — guard against zero denominators."
        )

    return {
        "timeComplexity": time_c,
        "spaceComplexity": space_c,
        "maxLoopDepth": max_loop_depth,
        "hasRecursion": has_recursion,
        "functionsDetected": sorted(declared_fns),
        "boundaryWarnings": boundary_warnings,
    }


def generate_test_cases(algorithm_type: str = "sort") -> List[Dict[str, Any]]:
    mode = algorithm_type.lower()
    if "search" in mode:
        return [
            {"id": "tc-normal", "category": "normal", "inputs": {"A": [10, 20, 30, 40, 50], "target": 30}, "expected": 2},
            {"id": "tc-first", "category": "edge", "inputs": {"A": [5, 15, 25, 35, 45], "target": 5}, "expected": 0},
            {"id": "tc-last", "category": "edge", "inputs": {"A": [5, 15, 25, 35, 45], "target": 45}, "expected": 4},
            {"id": "tc-missing", "category": "edge", "inputs": {"A": [10, 20, 30, 40], "target": 99}, "expected": -1},
            {"id": "tc-empty", "category": "empty", "inputs": {"A": [], "target": 10}, "expected": -1},
            {"id": "tc-single", "category": "edge", "inputs": {"A": [42], "target": 42}, "expected": 0},
            {"id": "tc-dup", "category": "duplicate", "inputs": {"A": [2, 2, 2, 2, 2], "target": 2}, "expected": 2},
        ]

    return [
        {"id": "tc-normal", "category": "normal", "inputs": {"A": [5, 2, 8, 1, 3]}, "expected": [1, 2, 3, 5, 8]},
        {"id": "tc-empty", "category": "empty", "inputs": {"A": []}, "expected": []},
        {"id": "tc-single", "category": "edge", "inputs": {"A": [42]}, "expected": [42]},
        {"id": "tc-dup", "category": "duplicate", "inputs": {"A": [4, 2, 4, 1, 2, 1]}, "expected": [1, 1, 2, 2, 4, 4]},
        {"id": "tc-sorted", "category": "edge", "inputs": {"A": [1, 2, 3, 4, 5]}, "expected": [1, 2, 3, 4, 5]},
        {"id": "tc-reversed", "category": "reversed", "inputs": {"A": [9, 7, 5, 3, 1]}, "expected": [1, 3, 5, 7, 9]},
    ]


def _explain_error(error_code: str, message: str, category: str) -> str:
    if error_code == "STEP_LIMIT_EXCEEDED":
        return "Infinite loop detected: execution exceeded the step limit. Check loop termination conditions and index increments."
    if error_code == "INDEX_OUT_OF_BOUNDS":
        return f"Boundary error on {category} input: an index accessed memory outside [0, length(A)-1]. Guard loop bounds carefully."
    if error_code == "DIVISION_BY_ZERO":
        return "Invalid arithmetic operation: attempted to divide or modulo by zero."
    if error_code == "RECURSION_LIMIT_EXCEEDED":
        return "Unbounded recursion detected: verify the base case stops recursive calls."
    if error_code == "LOGICAL_MISMATCH":
        return f"Logical error on {category} case: actual output did not match expected ground truth. {message}"
    return message


def run_automated_tests(
    code: str,
    algorithm_type: str = "sort",
    max_steps: int = 500,
) -> Dict[str, Any]:
    parse_res = parse_pseudocode(code)
    if not parse_res["valid"]:
        return {
            "status": "parse_error",
            "passed": 0,
            "failed": 0,
            "total": 0,
            "complexity": analyze_complexity(parse_res["ast"]),
            "diagnostics": parse_res["diagnostics"],
            "results": [],
            "suggestions": ["Fix syntax/semantic errors in the algorithm editor before running tests."],
        }

    ast = parse_res["ast"]
    complexity = analyze_complexity(ast)
    mode = "search" if "search" in algorithm_type.lower() else "sort"
    cases = generate_test_cases(mode)

    results: List[Dict[str, Any]] = []
    passed = 0
    failed = 0
    suggestions: List[str] = list(complexity["boundaryWarnings"])

    for tc in cases:
        exec_res = execute_pseudocode(
            ast=ast,
            inputs=tc["inputs"],
            max_steps=max_steps,
        )
        expected = tc["expected"]
        if exec_res["status"] != "completed":
            err = exec_res.get("error") or {}
            err_code = err.get("code", "RUNTIME_ERROR")
            err_msg = err.get("message", "Execution failed.")
            failed += 1
            results.append(
                {
                    "id": tc["id"],
                    "category": tc["category"],
                    "inputs": tc["inputs"],
                    "expected": expected,
                    "actual": None,
                    "passed": False,
                    "errorCode": err_code,
                    "explanation": _explain_error(err_code, err_msg, tc["category"]),
                    "stats": exec_res["stats"],
                }
            )
            continue

        actual = exec_res["result"] if mode == "search" else exec_res["finalArray"]
        # For duplicate binary search, any index matching target is valid
        if mode == "search" and tc["category"] == "duplicate":
            arr = tc["inputs"]["A"]
            target = tc["inputs"]["target"]
            ok = isinstance(actual, int) and 0 <= actual < len(arr) and arr[actual] == target
        else:
            ok = actual == expected

        if ok:
            passed += 1
            explanation = "Passed — actual execution output matches expected result."
        else:
            failed += 1
            explanation = _explain_error(
                "LOGICAL_MISMATCH",
                f"Expected {expected}, got {actual}.",
                tc["category"],
            )

        results.append(
            {
                "id": tc["id"],
                "category": tc["category"],
                "inputs": tc["inputs"],
                "expected": expected,
                "actual": actual,
                "passed": ok,
                "errorCode": None if ok else "LOGICAL_MISMATCH",
                "explanation": explanation,
                "stats": exec_res["stats"],
            }
        )

    if failed == 0 and passed > 0:
        suggestions.append("All automated test cases passed across normal, empty, duplicate, and boundary inputs.")
    elif failed > 0:
        suggestions.append("Review failed boundary or logical test cases and step through them in the Visual Dry Run.")

    return {
        "status": "passed" if failed == 0 else "failed",
        "passed": passed,
        "failed": failed,
        "total": len(cases),
        "complexity": complexity,
        "diagnostics": parse_res["diagnostics"],
        "results": results,
        "suggestions": suggestions,
    }
