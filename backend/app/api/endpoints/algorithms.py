from fastapi import APIRouter

from app.core.engine.interpreter import execute_pseudocode
from app.core.pseudocode.parser import parse_pseudocode
from app.schemas.algorithm import (
    ExecuteRequest,
    ExecuteResponse,
    ParseRequest,
    ParseResponse,
)

router = APIRouter(prefix="/algorithms", tags=["Algorithms"])


@router.post("/parse", response_model=ParseResponse)
def parse_algorithm(payload: ParseRequest) -> ParseResponse:
    result = parse_pseudocode(payload.code)
    return ParseResponse(**result)


@router.post("/validate", response_model=ParseResponse)
def validate_algorithm(payload: ParseRequest) -> ParseResponse:
    result = parse_pseudocode(payload.code)
    return ParseResponse(**result)


@router.post("/execute", response_model=ExecuteResponse)
def execute_algorithm(payload: ExecuteRequest) -> ExecuteResponse:
    result = execute_pseudocode(
        code=payload.code,
        ast=payload.ast,
        inputs=payload.inputs,
        entry_function=payload.entryFunction,
        max_steps=payload.maxSteps,
        max_recursion_depth=payload.maxRecursionDepth,
    )
    return ExecuteResponse(**result)
