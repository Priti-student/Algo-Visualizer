from typing import Any, Dict

from fastapi import APIRouter, HTTPException

from app.core.data_structures.structures import (
    DS_CATALOG,
    init_structure,
    operate_structure,
)
from app.schemas.data_structure import (
    DataStructureCatalogResponse,
    DataStructureInitRequest,
    DataStructureOperateRequest,
)

router = APIRouter(prefix="/data-structures", tags=["Data Structures"])


@router.get("", response_model=DataStructureCatalogResponse)
def list_data_structures() -> DataStructureCatalogResponse:
    return DataStructureCatalogResponse(items=DS_CATALOG)


@router.post("/{ds_id}/init")
def initialize_data_structure(
    ds_id: str, payload: DataStructureInitRequest
) -> Dict[str, Any]:
    try:
        return init_structure(ds_id, payload.input)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/{ds_id}/operate")
def execute_data_structure_operation(
    ds_id: str, payload: DataStructureOperateRequest
) -> Dict[str, Any]:
    try:
        return operate_structure(ds_id, payload.state, payload.operation, payload.args)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
