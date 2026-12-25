from typing import Any, Dict, List
from pydantic import BaseModel, Field


class DataStructureInitRequest(BaseModel):
    input: str = Field(default="", description="Custom initialization input string")


class DataStructureOperateRequest(BaseModel):
    state: Dict[str, Any]
    operation: str
    args: Dict[str, Any] = Field(default_factory=dict)


class DataStructureCatalogResponse(BaseModel):
    items: List[Dict[str, Any]]
