from typing import Any, Dict, List
from pydantic import BaseModel, Field


class ParseRequest(BaseModel):
    code: str = Field(..., description="Structured pseudocode source to parse")


class DiagnosticItem(BaseModel):
    severity: str
    code: str
    message: str
    line: int
    column: int


class ParseResponse(BaseModel):
    valid: bool
    ast: Dict[str, Any]
    diagnostics: List[DiagnosticItem]
    symbols: Dict[str, Any]
    tokenCount: int
