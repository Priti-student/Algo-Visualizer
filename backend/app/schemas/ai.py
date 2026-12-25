from typing import Any, Dict, List
from pydantic import BaseModel, Field


class AIGenerateRequest(BaseModel):
    prompt: str = Field(..., description="Natural-language algorithm description")
    pseudocode: str = Field(default="", description="Optional pseudocode to convert or explain")


class AIGenerateResponse(BaseModel):
    provider: str
    model: str
    algorithmName: str
    recommendedDataStructure: str
    timeComplexity: str
    spaceComplexity: str
    explanation: str
    pseudocode: str
    code: Dict[str, str]
    validation: Dict[str, Any]
    traceMapping: List[Dict[str, Any]]


class CodeValidateRequest(BaseModel):
    language: str
    code: str


class CodeValidateResponse(BaseModel):
    valid: bool
    language: str
    errors: List[str]
