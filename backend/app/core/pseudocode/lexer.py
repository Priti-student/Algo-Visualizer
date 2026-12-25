from __future__ import annotations

from dataclasses import dataclass
from typing import Any, List, Optional


KEYWORDS = {
    "function",
    "procedure",
    "return",
    "let",
    "var",
    "const",
    "if",
    "then",
    "else",
    "elif",
    "for",
    "to",
    "downto",
    "step",
    "in",
    "while",
    "do",
    "end",
    "and",
    "or",
    "not",
    "true",
    "false",
    "null",
    "break",
    "continue",
    "swap",
}

MULTI_CHAR_OPS = {
    ":=": "ASSIGN",
    "<-": "ASSIGN",
    "==": "EQ",
    "!=": "NEQ",
    "<=": "LTE",
    ">=": "GTE",
    "&&": "AND",
    "||": "OR",
}

SINGLE_CHAR_TOKENS = {
    "+": "PLUS",
    "-": "MINUS",
    "*": "STAR",
    "/": "SLASH",
    "%": "PERCENT",
    "=": "ASSIGN",
    "<": "LT",
    ">": "GT",
    "!": "NOT",
    "(": "LPAREN",
    ")": "RPAREN",
    "[": "LBRACKET",
    "]": "RBRACKET",
    "{": "LBRACE",
    "}": "RBRACE",
    ",": "COMMA",
    ":": "COLON",
    ";": "SEMI",
}


@dataclass
class Token:
    type: str
    value: Any
    line: int
    column: int

    def to_dict(self) -> dict[str, Any]:
        return {
            "type": self.type,
            "value": self.value,
            "line": self.line,
            "column": self.column,
        }


class LexerError(Exception):
    def __init__(self, message: str, line: int, column: int):
        super().__init__(message)
        self.message = message
        self.line = line
        self.column = column


def tokenize(source: str) -> List[Token]:
    tokens: List[Token] = []
    i = 0
    n = len(source)
    line = 1
    col = 1

    while i < n:
        ch = source[i]

        # Spaces & tabs
        if ch in (" ", "\t", "\r"):
            i += 1
            col += 1
            continue

        # Newlines
        if ch == "\n":
            tokens.append(Token("NEWLINE", "\\n", line, col))
            i += 1
            line += 1
            col = 1
            continue

        # Single-line comments: // ... or # ...
        if (ch == "/" and i + 1 < n and source[i + 1] == "/") or ch == "#":
            while i < n and source[i] != "\n":
                i += 1
                col += 1
            continue

        # Two-char operators
        if i + 1 < n and source[i : i + 2] in MULTI_CHAR_OPS:
            op = source[i : i + 2]
            tokens.append(Token(MULTI_CHAR_OPS[op], op, line, col))
            i += 2
            col += 2
            continue

        # String literal
        if ch in ('"', "'"):
            quote = ch
            start_col = col
            i += 1
            col += 1
            buf = []
            while i < n and source[i] != quote:
                if source[i] == "\n":
                    raise LexerError(
                        f"Unterminated string literal starting at line {line}, column {start_col}.",
                        line,
                        start_col,
                    )
                if source[i] == "\\" and i + 1 < n:
                    i += 1
                    col += 1
                buf.append(source[i])
                i += 1
                col += 1
            if i >= n:
                raise LexerError(
                    f"Unterminated string literal starting at line {line}, column {start_col}.",
                    line,
                    start_col,
                )
            i += 1
            col += 1
            tokens.append(Token("STRING", "".join(buf), line, start_col))
            continue

        # Number literal
        if ch.isdigit():
            start_col = col
            num_str = []
            has_dot = False
            while i < n and (source[i].isdigit() or (source[i] == "." and not has_dot)):
                if source[i] == ".":
                    has_dot = True
                num_str.append(source[i])
                i += 1
                col += 1
            raw = "".join(num_str)
            value: Any = float(raw) if has_dot else int(raw)
            tokens.append(Token("NUMBER", value, line, start_col))
            continue

        # Identifiers & keywords
        if ch.isalpha() or ch == "_":
            start_col = col
            ident = []
            while i < n and (source[i].isalnum() or source[i] == "_"):
                ident.append(source[i])
                i += 1
                col += 1
            word = "".join(ident)
            lower = word.lower()
            if lower in KEYWORDS:
                tokens.append(Token("KEYWORD", lower, line, start_col))
            else:
                tokens.append(Token("IDENT", word, line, start_col))
            continue

        # Single-char punctuation & operators
        if ch in SINGLE_CHAR_TOKENS:
            tokens.append(Token(SINGLE_CHAR_TOKENS[ch], ch, line, col))
            i += 1
            col += 1
            continue

        raise LexerError(
            f"Unexpected character '{ch}' at line {line}, column {col}.",
            line,
            col,
        )

    tokens.append(Token("EOF", None, line, col))
    return tokens
