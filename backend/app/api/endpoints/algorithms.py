from fastapi import APIRouter

from app.core.pseudocode.parser import parse_pseudocode
from app.schemas.algorithm import ParseRequest, ParseResponse

router = APIRouter(prefix="/algorithms", tags=["Algorithms"])


@router.post("/parse", response_model=ParseResponse)
def parse_algorithm(payload: ParseRequest) -> ParseResponse:
    result = parse_pseudocode(payload.code)
    return ParseResponse(**result)


@router.post("/validate", response_model=ParseResponse)
def validate_algorithm(payload: ParseRequest) -> ParseResponse:
    result = parse_pseudocode(payload.code)
    return ParseResponse(**result)
