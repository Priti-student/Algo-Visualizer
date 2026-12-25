from datetime import datetime
from typing import Any, List, Optional
from pydantic import BaseModel, Field


class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=4, max_length=255)
    password: str = Field(..., min_length=6, max_length=128)
    fullName: str = Field(default="", max_length=120)


class LoginRequest(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    fullName: str
    createdAt: datetime


class AuthResponse(BaseModel):
    token: str
    user: UserResponse


class ProjectCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=160)
    algorithmId: str = Field(default="quick-sort")
    dataStructure: str = Field(default="array")
    pseudocode: str = Field(default="")
    dataset: List[Any] = Field(default_factory=list)
    targetValue: Optional[str] = None
    status: str = Field(default="Saved")


class ProjectUpdateRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=160)
    algorithmId: Optional[str] = None
    dataStructure: Optional[str] = None
    pseudocode: Optional[str] = None
    dataset: Optional[List[Any]] = None
    targetValue: Optional[str] = None
    status: Optional[str] = None


class ProjectResponse(BaseModel):
    id: int
    name: str
    algorithmId: str
    dataStructure: str
    pseudocode: str
    dataset: List[Any]
    targetValue: Optional[str] = None
    status: str
    createdAt: datetime
    updatedAt: datetime


class TestCaseCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    category: str = Field(default="normal")
    inputs: dict[str, Any] = Field(default_factory=dict)
    expected: Any = None


class ExecutionCreateRequest(BaseModel):
    projectId: Optional[int] = None
    algorithmName: str
    status: str = "completed"
    steps: int = 0
    comparisons: int = 0
    swaps: int = 0
