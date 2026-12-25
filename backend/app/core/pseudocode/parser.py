from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional, Set

from app.core.pseudocode.lexer import LexerError, Token, tokenize


BUILTIN_FUNCTIONS: Set[str] = {
    "length",
    "len",
    "floor",
    "ceil",
    "abs",
    "min",
    "max",
    "swap",
    "print",
    "push",
    "pop",
    "append",
    "sort",
}


@dataclass
class Diagnostic:
    severity: str  # "error" | "warning"
    code: str
    message: str
    line: int
    column: int

    def to_dict(self) -> Dict[str, Any]:
        return {
            "severity": self.severity,
            "code": self.code,
            "message": self.message,
            "line": self.line,
            "column": self.column,
        }


class ParseError(Exception):
    def __init__(self, message: str, line: int, column: int, code: str = "SYNTAX_ERROR"):
        super().__init__(message)
        self.message = message
        self.line = line
        self.column = column
        self.code = code


class Parser:
    def __init__(self, tokens: List[Token]):
        self.tokens = tokens
        self.pos = 0
        self.diagnostics: List[Diagnostic] = []

    def current(self) -> Token:
        if self.pos >= len(self.tokens):
            return self.tokens[-1]
        return self.tokens[self.pos]

    def peek(self, offset: int = 1) -> Token:
        idx = self.pos + offset
        if idx >= len(self.tokens):
            return self.tokens[-1]
        return self.tokens[idx]

    def advance(self) -> Token:
        tok = self.current()
        self.pos = min(self.pos + 1, len(self.tokens) - 1)
        return tok

    def match_type(self, *types: str) -> Optional[Token]:
        if self.current().type in types:
            return self.advance()
        return None

    def match_keyword(self, *words: str) -> Optional[Token]:
        tok = self.current()
        if tok.type == "KEYWORD" and tok.value in words:
            return self.advance()
        return None

    def expect_type(self, tok_type: str, msg: str) -> Token:
        tok = self.current()
        if tok.type == tok_type:
            return self.advance()
        raise ParseError(msg, tok.line, tok.column)

    def expect_keyword(self, word: str, msg: str) -> Token:
        tok = self.current()
        if tok.type == "KEYWORD" and tok.value == word:
            return self.advance()
        raise ParseError(msg, tok.line, tok.column)

    def skip_newlines(self) -> None:
        while self.current().type in ("NEWLINE", "SEMI"):
            self.advance()

    def parse(self) -> Dict[str, Any]:
        body: List[Dict[str, Any]] = []
        self.skip_newlines()
        while self.current().type != "EOF":
            try:
                stmt = self.parse_statement()
                if stmt is not None:
                    body.append(stmt)
            except ParseError as exc:
                self.diagnostics.append(
                    Diagnostic("error", exc.code, exc.message, exc.line, exc.column)
                )
                self._synchronize()
            self.skip_newlines()
        return {"type": "Program", "body": body}

    def _synchronize(self) -> None:
        while self.current().type not in ("EOF", "NEWLINE", "SEMI", "RBRACE"):
            if self.current().type == "KEYWORD" and self.current().value in (
                "function",
                "procedure",
                "if",
                "for",
                "while",
                "return",
                "let",
                "var",
                "const",
                "end",
            ):
                break
            self.advance()
        if self.current().type in ("NEWLINE", "SEMI"):
            self.advance()

    def parse_statement(self) -> Optional[Dict[str, Any]]:
        self.skip_newlines()
        tok = self.current()
        if tok.type == "EOF":
            return None

        if tok.type == "KEYWORD":
            kw = tok.value
            if kw in ("function", "procedure"):
                return self.parse_function()
            if kw in ("let", "var", "const"):
                return self.parse_var_declaration()
            if kw == "if":
                return self.parse_if()
            if kw == "for":
                return self.parse_for()
            if kw == "while":
                return self.parse_while()
            if kw == "return":
                return self.parse_return()
            if kw == "break":
                self.advance()
                return {"type": "BreakStatement", "line": tok.line, "column": tok.column}
            if kw == "continue":
                self.advance()
                return {"type": "ContinueStatement", "line": tok.line, "column": tok.column}
            if kw == "swap":
                return self.parse_swap()

        # Assignment or expression statement
        expr = self.parse_expression()
        if self.match_type("ASSIGN"):
            value = self.parse_expression()
            if expr["type"] not in ("Identifier", "IndexExpression"):
                raise ParseError(
                    "Invalid assignment target. Expected a variable or array element.",
                    tok.line,
                    tok.column,
                )
            return {
                "type": "Assignment",
                "target": expr,
                "value": value,
                "line": tok.line,
                "column": tok.column,
            }
        return {
            "type": "ExpressionStatement",
            "expression": expr,
            "line": tok.line,
            "column": tok.column,
        }

    def parse_block(self, stop_keywords: Set[str]) -> List[Dict[str, Any]]:
        stmts: List[Dict[str, Any]] = []
        self.skip_newlines()

        if self.match_type("LBRACE"):
            self.skip_newlines()
            while self.current().type not in ("RBRACE", "EOF"):
                stmt = self.parse_statement()
                if stmt is not None:
                    stmts.append(stmt)
                self.skip_newlines()
            self.expect_type("RBRACE", "Expected '}' to close block.")
            return stmts

        while self.current().type != "EOF":
            self.skip_newlines()
            tok = self.current()
            if tok.type == "EOF" or tok.type == "RBRACE":
                break
            if tok.type == "KEYWORD" and tok.value in stop_keywords:
                break
            stmt = self.parse_statement()
            if stmt is not None:
                stmts.append(stmt)
            self.skip_newlines()
        return stmts

    def parse_function(self) -> Dict[str, Any]:
        kw_tok = self.advance()
        name_tok = self.expect_type(
            "IDENT", f"Expected function name after '{kw_tok.value}'."
        )
        self.expect_type("LPAREN", f"Expected '(' after function name '{name_tok.value}'.")
        params: List[str] = []
        if self.current().type != "RPAREN":
            while True:
                p_tok = self.expect_type("IDENT", "Expected parameter name.")
                params.append(p_tok.value)
                # Optional type annotation: param : type
                if self.match_type("COLON"):
                    while self.current().type not in ("COMMA", "RPAREN", "NEWLINE", "EOF"):
                        self.advance()
                if not self.match_type("COMMA"):
                    break
        self.expect_type("RPAREN", f"Expected ')' after parameters of '{name_tok.value}'.")
        self.skip_newlines()

        uses_braces = self.current().type == "LBRACE"
        body = self.parse_block({"end"})
        if not uses_braces and self.current().type == "KEYWORD" and self.current().value == "end":
            self.advance()

        return {
            "type": "FunctionDeclaration",
            "name": name_tok.value,
            "params": params,
            "body": body,
            "line": kw_tok.line,
            "column": kw_tok.column,
        }

    def parse_var_declaration(self) -> Dict[str, Any]:
        kw_tok = self.advance()
        name_tok = self.expect_type(
            "IDENT", f"Expected variable name after '{kw_tok.value}'."
        )
        init = None
        if self.match_type("ASSIGN"):
            init = self.parse_expression()
        return {
            "type": "VariableDeclaration",
            "kind": kw_tok.value,
            "name": name_tok.value,
            "init": init,
            "line": kw_tok.line,
            "column": kw_tok.column,
        }

    def parse_swap(self) -> Dict[str, Any]:
        kw_tok = self.advance()
        self.expect_type("LPAREN", "Expected '(' after 'swap'.")
        first = self.parse_expression()
        self.expect_type("COMMA", "Expected ',' between swap operands.")
        second = self.parse_expression()
        self.expect_type("RPAREN", "Expected ')' after swap operands.")
        return {
            "type": "SwapStatement",
            "left": first,
            "right": second,
            "line": kw_tok.line,
            "column": kw_tok.column,
        }

    def parse_if(self) -> Dict[str, Any]:
        kw_tok = self.advance()
        condition = self.parse_expression()
        self.match_keyword("then")
        self.skip_newlines()

        uses_braces = self.current().type == "LBRACE"
        consequent = self.parse_block({"else", "elif", "end"})
        alternate: List[Dict[str, Any]] = []

        if self.current().type == "KEYWORD" and self.current().value == "elif":
            alternate = [self.parse_if()]
        elif self.match_keyword("else"):
            if self.current().type == "KEYWORD" and self.current().value == "if":
                alternate = [self.parse_if()]
            else:
                self.skip_newlines()
                alternate = self.parse_block({"end"})
                if (
                    not uses_braces
                    and self.current().type == "KEYWORD"
                    and self.current().value == "end"
                ):
                    self.advance()
        elif not uses_braces and self.current().type == "KEYWORD" and self.current().value == "end":
            self.advance()

        return {
            "type": "IfStatement",
            "condition": condition,
            "consequent": consequent,
            "alternate": alternate,
            "line": kw_tok.line,
            "column": kw_tok.column,
        }

    def parse_for(self) -> Dict[str, Any]:
        kw_tok = self.advance()
        var_tok = self.expect_type("IDENT", "Expected loop variable name after 'for'.")
        if self.match_type("ASSIGN"):
            start_expr = self.parse_expression()
            direction = "to"
            if self.match_keyword("to"):
                direction = "to"
            elif self.match_keyword("downto"):
                direction = "downto"
            else:
                tok = self.current()
                raise ParseError(
                    "Expected 'to' or 'downto' in for loop.", tok.line, tok.column
                )
            end_expr = self.parse_expression()
            step_expr = None
            if self.match_keyword("step"):
                step_expr = self.parse_expression()
            self.match_keyword("do")
            self.skip_newlines()

            uses_braces = self.current().type == "LBRACE"
            body = self.parse_block({"end"})
            if not uses_braces and self.current().type == "KEYWORD" and self.current().value == "end":
                self.advance()

            return {
                "type": "ForRangeLoop",
                "variable": var_tok.value,
                "start": start_expr,
                "end": end_expr,
                "direction": direction,
                "step": step_expr,
                "body": body,
                "line": kw_tok.line,
                "column": kw_tok.column,
            }

        if self.match_keyword("in"):
            iterable = self.parse_expression()
            self.match_keyword("do")
            self.skip_newlines()
            uses_braces = self.current().type == "LBRACE"
            body = self.parse_block({"end"})
            if not uses_braces and self.current().type == "KEYWORD" and self.current().value == "end":
                self.advance()
            return {
                "type": "ForInLoop",
                "variable": var_tok.value,
                "iterable": iterable,
                "body": body,
                "line": kw_tok.line,
                "column": kw_tok.column,
            }

        raise ParseError(
            "Expected ':=' (or '=') or 'in' after for loop variable.",
            self.current().line,
            self.current().column,
        )

    def parse_while(self) -> Dict[str, Any]:
        kw_tok = self.advance()
        condition = self.parse_expression()
        self.match_keyword("do")
        self.skip_newlines()
        uses_braces = self.current().type == "LBRACE"
        body = self.parse_block({"end"})
        if not uses_braces and self.current().type == "KEYWORD" and self.current().value == "end":
            self.advance()
        return {
            "type": "WhileLoop",
            "condition": condition,
            "body": body,
            "line": kw_tok.line,
            "column": kw_tok.column,
        }

    def parse_return(self) -> Dict[str, Any]:
        kw_tok = self.advance()
        value = None
        if self.current().type not in ("NEWLINE", "SEMI", "RBRACE", "EOF"):
            if not (
                self.current().type == "KEYWORD"
                and self.current().value in ("end", "else", "elif")
            ):
                value = self.parse_expression()
        return {
            "type": "ReturnStatement",
            "value": value,
            "line": kw_tok.line,
            "column": kw_tok.column,
        }

    # --- Expressions (precedence climbing) ---
    def parse_expression(self) -> Dict[str, Any]:
        return self.parse_or()

    def parse_or(self) -> Dict[str, Any]:
        expr = self.parse_and()
        while self.current().type == "OR" or (
            self.current().type == "KEYWORD" and self.current().value == "or"
        ):
            op = self.advance()
            right = self.parse_and()
            expr = {
                "type": "BinaryExpression",
                "operator": "or",
                "left": expr,
                "right": right,
                "line": op.line,
                "column": op.column,
            }
        return expr

    def parse_and(self) -> Dict[str, Any]:
        expr = self.parse_equality()
        while self.current().type == "AND" or (
            self.current().type == "KEYWORD" and self.current().value == "and"
        ):
            op = self.advance()
            right = self.parse_equality()
            expr = {
                "type": "BinaryExpression",
                "operator": "and",
                "left": expr,
                "right": right,
                "line": op.line,
                "column": op.column,
            }
        return expr

    def parse_equality(self) -> Dict[str, Any]:
        expr = self.parse_comparison()
        while self.current().type in ("EQ", "NEQ"):
            op = self.advance()
            right = self.parse_comparison()
            expr = {
                "type": "BinaryExpression",
                "operator": op.value,
                "left": expr,
                "right": right,
                "line": op.line,
                "column": op.column,
            }
        return expr

    def parse_comparison(self) -> Dict[str, Any]:
        expr = self.parse_term()
        while self.current().type in ("LT", "LTE", "GT", "GTE"):
            op = self.advance()
            right = self.parse_term()
            expr = {
                "type": "BinaryExpression",
                "operator": op.value,
                "left": expr,
                "right": right,
                "line": op.line,
                "column": op.column,
            }
        return expr

    def parse_term(self) -> Dict[str, Any]:
        expr = self.parse_factor()
        while self.current().type in ("PLUS", "MINUS"):
            op = self.advance()
            right = self.parse_factor()
            expr = {
                "type": "BinaryExpression",
                "operator": op.value,
                "left": expr,
                "right": right,
                "line": op.line,
                "column": op.column,
            }
        return expr

    def parse_factor(self) -> Dict[str, Any]:
        expr = self.parse_unary()
        while self.current().type in ("STAR", "SLASH", "PERCENT"):
            op = self.advance()
            right = self.parse_unary()
            expr = {
                "type": "BinaryExpression",
                "operator": op.value,
                "left": expr,
                "right": right,
                "line": op.line,
                "column": op.column,
            }
        return expr

    def parse_unary(self) -> Dict[str, Any]:
        if self.current().type in ("MINUS", "NOT") or (
            self.current().type == "KEYWORD" and self.current().value == "not"
        ):
            op = self.advance()
            operand = self.parse_unary()
            return {
                "type": "UnaryExpression",
                "operator": op.value,
                "operand": operand,
                "line": op.line,
                "column": op.column,
            }
        return self.parse_postfix()

    def parse_postfix(self) -> Dict[str, Any]:
        expr = self.parse_primary()
        while True:
            if self.match_type("LBRACKET"):
                idx_expr = self.parse_expression()
                self.expect_type("RBRACKET", "Expected ']' after index expression.")
                expr = {
                    "type": "IndexExpression",
                    "object": expr,
                    "index": idx_expr,
                    "line": expr.get("line", 1),
                    "column": expr.get("column", 1),
                }
            elif self.match_type("LPAREN"):
                args: List[Dict[str, Any]] = []
                if self.current().type != "RPAREN":
                    while True:
                        args.append(self.parse_expression())
                        if not self.match_type("COMMA"):
                            break
                self.expect_type("RPAREN", "Expected ')' after function arguments.")
                expr = {
                    "type": "CallExpression",
                    "callee": expr,
                    "arguments": args,
                    "line": expr.get("line", 1),
                    "column": expr.get("column", 1),
                }
            else:
                break
        return expr

    def parse_primary(self) -> Dict[str, Any]:
        tok = self.current()
        if tok.type == "NUMBER":
            self.advance()
            return {"type": "Literal", "value": tok.value, "rawType": "number", "line": tok.line, "column": tok.column}
        if tok.type == "STRING":
            self.advance()
            return {"type": "Literal", "value": tok.value, "rawType": "string", "line": tok.line, "column": tok.column}
        if tok.type == "KEYWORD" and tok.value in ("true", "false", "null"):
            self.advance()
            val = True if tok.value == "true" else False if tok.value == "false" else None
            return {"type": "Literal", "value": val, "rawType": tok.value, "line": tok.line, "column": tok.column}
        if tok.type == "IDENT":
            self.advance()
            return {"type": "Identifier", "name": tok.value, "line": tok.line, "column": tok.column}
        if self.match_type("LPAREN"):
            expr = self.parse_expression()
            self.expect_type("RPAREN", "Expected ')' to close parenthesized expression.")
            return expr
        if self.match_type("LBRACKET"):
            elements: List[Dict[str, Any]] = []
            if self.current().type != "RBRACKET":
                while True:
                    elements.append(self.parse_expression())
                    if not self.match_type("COMMA"):
                        break
            self.expect_type("RBRACKET", "Expected ']' to close array literal.")
            return {"type": "ArrayLiteral", "elements": elements, "line": tok.line, "column": tok.column}

        raise ParseError(
            f"Unexpected token '{tok.value if tok.value is not None else 'end of input'}'.",
            tok.line,
            tok.column,
        )


def analyze_semantics(ast: Dict[str, Any]) -> tuple[List[Diagnostic], Dict[str, Any]]:
    diagnostics: List[Diagnostic] = []
    declared_functions: Dict[str, int] = {}
    variables: Set[str] = set()
    scopes: List[Set[str]] = [set()]

    def collect_functions(nodes: List[Dict[str, Any]]) -> None:
        for node in nodes:
            if node["type"] == "FunctionDeclaration":
                name = node["name"]
                if name in declared_functions:
                    diagnostics.append(
                        Diagnostic(
                            "warning",
                            "DUPLICATE_FUNCTION",
                            f"Function '{name}' is already declared.",
                            node["line"],
                            node["column"],
                        )
                    )
                declared_functions[name] = len(node["params"])

    def is_declared(name: str) -> bool:
        return any(name in s for s in reversed(scopes))

    def declare(name: str) -> None:
        scopes[-1].add(name)
        variables.add(name)

    def visit_expr(node: Optional[Dict[str, Any]], in_loop: bool, in_fn: bool) -> None:
        if node is None:
            return
        ntype = node["type"]
        if ntype == "Identifier":
            name = node["name"]
            if not is_declared(name) and name not in declared_functions and name not in BUILTIN_FUNCTIONS:
                diagnostics.append(
                    Diagnostic(
                        "warning",
                        "UNDECLARED_IDENTIFIER",
                        f"Identifier '{name}' may be used before assignment.",
                        node["line"],
                        node["column"],
                    )
                )
        elif ntype == "BinaryExpression":
            visit_expr(node["left"], in_loop, in_fn)
            visit_expr(node["right"], in_loop, in_fn)
        elif ntype == "UnaryExpression":
            visit_expr(node["operand"], in_loop, in_fn)
        elif ntype == "IndexExpression":
            visit_expr(node["object"], in_loop, in_fn)
            visit_expr(node["index"], in_loop, in_fn)
        elif ntype == "ArrayLiteral":
            for el in node["elements"]:
                visit_expr(el, in_loop, in_fn)
        elif ntype == "CallExpression":
            callee = node["callee"]
            if callee["type"] == "Identifier":
                fname = callee["name"]
                if fname not in declared_functions and fname not in BUILTIN_FUNCTIONS:
                    diagnostics.append(
                        Diagnostic(
                            "warning",
                            "UNKNOWN_FUNCTION",
                            f"Call to unknown function '{fname}'.",
                            node["line"],
                            node["column"],
                        )
                    )
                elif fname in declared_functions:
                    expected = declared_functions[fname]
                    actual = len(node["arguments"])
                    if actual != expected:
                        diagnostics.append(
                            Diagnostic(
                                "error",
                                "ARITY_MISMATCH",
                                f"Function '{fname}' expects {expected} argument(s), got {actual}.",
                                node["line"],
                                node["column"],
                            )
                        )
            for arg in node["arguments"]:
                visit_expr(arg, in_loop, in_fn)

    def visit_stmt(node: Dict[str, Any], in_loop: bool, in_fn: bool) -> None:
        ntype = node["type"]
        if ntype == "FunctionDeclaration":
            scopes.append(set(node["params"]))
            for p in node["params"]:
                variables.add(p)
            for s in node["body"]:
                visit_stmt(s, False, True)
            scopes.pop()
        elif ntype == "VariableDeclaration":
            visit_expr(node["init"], in_loop, in_fn)
            declare(node["name"])
        elif ntype == "Assignment":
            visit_expr(node["value"], in_loop, in_fn)
            if node["target"]["type"] == "Identifier":
                declare(node["target"]["name"])
            else:
                visit_expr(node["target"], in_loop, in_fn)
        elif ntype == "SwapStatement":
            visit_expr(node["left"], in_loop, in_fn)
            visit_expr(node["right"], in_loop, in_fn)
        elif ntype == "IfStatement":
            visit_expr(node["condition"], in_loop, in_fn)
            scopes.append(set())
            for s in node["consequent"]:
                visit_stmt(s, in_loop, in_fn)
            scopes.pop()
            if node["alternate"]:
                scopes.append(set())
                for s in node["alternate"]:
                    visit_stmt(s, in_loop, in_fn)
                scopes.pop()
        elif ntype == "ForRangeLoop":
            visit_expr(node["start"], in_loop, in_fn)
            visit_expr(node["end"], in_loop, in_fn)
            visit_expr(node["step"], in_loop, in_fn)
            scopes.append({node["variable"]})
            variables.add(node["variable"])
            for s in node["body"]:
                visit_stmt(s, True, in_fn)
            scopes.pop()
        elif ntype == "ForInLoop":
            visit_expr(node["iterable"], in_loop, in_fn)
            scopes.append({node["variable"]})
            variables.add(node["variable"])
            for s in node["body"]:
                visit_stmt(s, True, in_fn)
            scopes.pop()
        elif ntype == "WhileLoop":
            visit_expr(node["condition"], in_loop, in_fn)
            scopes.append(set())
            for s in node["body"]:
                visit_stmt(s, True, in_fn)
            scopes.pop()
        elif ntype == "ReturnStatement":
            if not in_fn:
                diagnostics.append(
                    Diagnostic(
                        "error",
                        "RETURN_OUTSIDE_FUNCTION",
                        "'return' statement must be inside a function or procedure.",
                        node["line"],
                        node["column"],
                    )
                )
            visit_expr(node["value"], in_loop, in_fn)
        elif ntype in ("BreakStatement", "ContinueStatement"):
            if not in_loop:
                kw = "break" if ntype == "BreakStatement" else "continue"
                diagnostics.append(
                    Diagnostic(
                        "error",
                        "LOOP_CONTROL_OUTSIDE_LOOP",
                        f"'{kw}' statement can only be used inside a loop.",
                        node["line"],
                        node["column"],
                    )
                )
        elif ntype == "ExpressionStatement":
            visit_expr(node["expression"], in_loop, in_fn)

    collect_functions(ast["body"])
    for stmt in ast["body"]:
        visit_stmt(stmt, False, False)

    symbols = {
        "functions": [
            {"name": name, "paramsCount": count}
            for name, count in declared_functions.items()
        ],
        "variables": sorted(variables),
    }
    return diagnostics, symbols


def parse_pseudocode(source: str) -> Dict[str, Any]:
    if not source or not source.strip():
        return {
            "valid": False,
            "ast": {"type": "Program", "body": []},
            "diagnostics": [
                Diagnostic(
                    "error",
                    "EMPTY_INPUT",
                    "Algorithm editor is empty. Enter pseudocode to parse.",
                    1,
                    1,
                ).to_dict()
            ],
            "symbols": {"functions": [], "variables": []},
            "tokenCount": 0,
        }

    try:
        tokens = tokenize(source)
    except LexerError as exc:
        return {
            "valid": False,
            "ast": {"type": "Program", "body": []},
            "diagnostics": [
                Diagnostic("error", "LEXER_ERROR", exc.message, exc.line, exc.column).to_dict()
            ],
            "symbols": {"functions": [], "variables": []},
            "tokenCount": 0,
        }

    parser = Parser(tokens)
    ast = parser.parse()
    semantic_diagnostics, symbols = analyze_semantics(ast)
    all_diagnostics = parser.diagnostics + semantic_diagnostics
    has_errors = any(d.severity == "error" for d in all_diagnostics)

    return {
        "valid": not has_errors,
        "ast": ast,
        "diagnostics": [d.to_dict() for d in all_diagnostics],
        "symbols": symbols,
        "tokenCount": len(tokens),
    }
