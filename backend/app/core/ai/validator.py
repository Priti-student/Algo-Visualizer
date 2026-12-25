from __future__ import annotations

import ast
import re
from typing import Any, Dict, List


def _check_balanced_delimiters(code: str) -> List[str]:
    errors: List[str] = []
    stack: List[tuple[str, int]] = []
    pairs = {")": "(", "}": "{", "]": "["}
    in_string: str | None = None
    i = 0
    line = 1
    while i < len(code):
        ch = code[i]
        if ch == "\n":
            line += 1
        if in_string:
            if ch == "\\" and i + 1 < len(code):
                i += 2
                continue
            if ch == in_string:
                in_string = None
            i += 1
            continue
        if ch == "/" and i + 1 < len(code) and code[i + 1] == "/":
            while i < len(code) and code[i] != "\n":
                i += 1
            continue
        if ch in ('"', "'"):
            in_string = ch
        elif ch in "({[":
            stack.append((ch, line))
        elif ch in ")}]":
            if not stack or stack[-1][0] != pairs[ch]:
                errors.append(f"Unmatched '{ch}' at line {line}.")
            else:
                stack.pop()
        i += 1
    for opener, ln in stack:
        errors.append(f"Unclosed '{opener}' opened at line {ln}.")
    return errors


def validate_generated_code(language: str, code: str) -> Dict[str, Any]:
    lang = language.lower().strip()
    cleaned = code.strip()
    if not cleaned:
        return {"valid": False, "language": lang, "errors": ["Generated code is empty."]}

    if lang in ("python", "py"):
        try:
            ast.parse(cleaned)
            return {"valid": True, "language": "python", "errors": []}
        except SyntaxError as exc:
            return {
                "valid": False,
                "language": "python",
                "errors": [f"Python syntax error at line {exc.lineno}: {exc.msg}"],
            }

    if lang in ("cpp", "c++"):
        errors = _check_balanced_delimiters(cleaned)
        if not re.search(r"\b(void|int|double|bool|auto|std::vector|vector|template)\b", cleaned):
            errors.append("Missing expected C++ function/type declaration.")
        return {"valid": len(errors) == 0, "language": "cpp", "errors": errors}

    if lang == "java":
        errors = _check_balanced_delimiters(cleaned)
        if not re.search(r"\b(class|public|private|static|void|int)\b", cleaned):
            errors.append("Missing expected Java class or method declaration.")
        return {"valid": len(errors) == 0, "language": "java", "errors": errors}

    return {"valid": True, "language": lang, "errors": []}
