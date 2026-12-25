from typing import Any, Dict, List, Optional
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


class ExecuteRequest(BaseModel):
    code: str = Field(default="", description="Pseudocode source to execute")
    ast: Optional[Dict[str, Any]] = Field(default=None, description="Optional pre-parsed AST")
    inputs: Dict[str, Any] = Field(default_factory=dict, description="Input variables (e.g., A, target)")
    entryFunction: Optional[str] = Field(default=None, description="Optional entry function name")
    maxSteps: int = Field(default=500, ge=10, le=5000)
    maxRecursionDepth: int = Field(default=64, ge=4, le=256)


class ExecuteResponse(BaseModel):
    status: str
    error: Optional[Dict[str, Any]] = None
    result: Any = None
    events: List[Dict[str, Any]]
    finalArray: List[Any]
    finalVariables: Dict[str, Any]
    output: List[str]
    stats: Dict[str, Any]
