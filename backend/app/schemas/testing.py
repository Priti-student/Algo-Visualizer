from typing import Any, Dict, List
from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    code: str


class RunTestSuiteRequest(BaseModel):
    code: str
    algorithmType: str = Field(default="sort", description="'sort' or 'search'")
    maxSteps: int = Field(default=500, ge=10, le=5000)


class RunTestSuiteResponse(BaseModel):
    status: str
    passed: int
    failed: int
    total: int
    complexity: Dict[str, Any]
    diagnostics: List[Dict[str, Any]]
    results: List[Dict[str, Any]]
    suggestions: List[str]
