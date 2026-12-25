from fastapi import APIRouter

from app.core.pseudocode.parser import parse_pseudocode
from app.core.testing.debugger import analyze_complexity, run_automated_tests
from app.schemas.testing import (
    AnalyzeRequest,
    RunTestSuiteRequest,
    RunTestSuiteResponse,
)

router = APIRouter(prefix="/testing", tags=["Debugging & Testing"])


@router.post("/analyze")
def analyze_algorithm(payload: AnalyzeRequest):
    parsed = parse_pseudocode(payload.code)
    return {
        "valid": parsed["valid"],
        "diagnostics": parsed["diagnostics"],
        "complexity": analyze_complexity(parsed["ast"]),
    }


@router.post("/run-suite", response_model=RunTestSuiteResponse)
def run_test_suite(payload: RunTestSuiteRequest) -> RunTestSuiteResponse:
    return RunTestSuiteResponse(
        **run_automated_tests(
            code=payload.code,
            algorithm_type=payload.algorithmType,
            max_steps=payload.maxSteps,
        )
    )
