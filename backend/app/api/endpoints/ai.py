from fastapi import APIRouter

from app.core.ai.groq_service import generate_with_groq
from app.core.ai.validator import validate_generated_code
from app.core.config import get_settings
from app.schemas.ai import (
    AIGenerateRequest,
    AIGenerateResponse,
    CodeValidateRequest,
    CodeValidateResponse,
)

router = APIRouter(prefix="/ai", tags=["Groq AI"])


@router.get("/status")
def ai_status():
    settings = get_settings()
    return {
        "configured": bool(settings.GROQ_API_KEY),
        "model": settings.GROQ_MODEL,
        "provider": "groq" if settings.GROQ_API_KEY else "local-fallback",
    }


@router.post("/generate", response_model=AIGenerateResponse)
async def generate_algorithm(payload: AIGenerateRequest) -> AIGenerateResponse:
    result = await generate_with_groq(payload.prompt, payload.pseudocode)
    return AIGenerateResponse(**result)


@router.post("/validate-code", response_model=CodeValidateResponse)
def validate_code(payload: CodeValidateRequest) -> CodeValidateResponse:
    return CodeValidateResponse(**validate_generated_code(payload.language, payload.code))
