import json
from typing import Any, Dict, List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.models import ExecutionRecord, Project, SavedTestCase, User
from app.db.session import get_db
from app.schemas.auth import (
    ExecutionCreateRequest,
    ProjectCreateRequest,
    ProjectResponse,
    ProjectUpdateRequest,
    TestCaseCreateRequest,
)

router = APIRouter(tags=["Projects & History"])


def _to_project_response(p: Project) -> ProjectResponse:
    try:
        ds = json.loads(p.dataset_json or "[]")
    except Exception:
        ds = []
    return ProjectResponse(
        id=p.id,
        name=p.name,
        algorithmId=p.algorithm_id,
        dataStructure=p.data_structure,
        pseudocode=p.pseudocode,
        dataset=ds,
        targetValue=p.target_value,
        status=p.status,
        createdAt=p.created_at,
        updatedAt=p.updated_at,
    )


def _get_owned_project(db: Session, project_id: int, user_id: int) -> Project:
    proj = (
        db.query(Project)
        .filter(Project.id == project_id, Project.user_id == user_id)
        .first()
    )
    if not proj:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found or access denied.",
        )
    return proj


@router.get("/projects", response_model=List[ProjectResponse])
def list_projects(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> List[ProjectResponse]:
    rows = (
        db.query(Project)
        .filter(Project.user_id == current_user.id)
        .order_by(Project.updated_at.desc())
        .all()
    )
    return [_to_project_response(r) for r in rows]


@router.post("/projects", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    payload: ProjectCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ProjectResponse:
    proj = Project(
        user_id=current_user.id,
        name=payload.name.strip(),
        algorithm_id=payload.algorithmId,
        data_structure=payload.dataStructure,
        pseudocode=payload.pseudocode,
        dataset_json=json.dumps(payload.dataset),
        target_value=payload.targetValue,
        status=payload.status,
    )
    db.add(proj)
    db.commit()
    db.refresh(proj)
    return _to_project_response(proj)


@router.get("/projects/{project_id}", response_model=ProjectResponse)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ProjectResponse:
    return _to_project_response(_get_owned_project(db, project_id, current_user.id))


@router.patch("/projects/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: int,
    payload: ProjectUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ProjectResponse:
    proj = _get_owned_project(db, project_id, current_user.id)
    if payload.name is not None:
        proj.name = payload.name.strip()
    if payload.algorithmId is not None:
        proj.algorithm_id = payload.algorithmId
    if payload.dataStructure is not None:
        proj.data_structure = payload.dataStructure
    if payload.pseudocode is not None:
        proj.pseudocode = payload.pseudocode
    if payload.dataset is not None:
        proj.dataset_json = json.dumps(payload.dataset)
    if payload.targetValue is not None:
        proj.target_value = payload.targetValue
    if payload.status is not None:
        proj.status = payload.status
    db.commit()
    db.refresh(proj)
    return _to_project_response(proj)


@router.delete("/projects/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    proj = _get_owned_project(db, project_id, current_user.id)
    db.delete(proj)
    db.commit()
    return {"status": "deleted", "id": project_id}


@router.get("/projects/{project_id}/test-cases")
def list_test_cases(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> List[Dict[str, Any]]:
    _get_owned_project(db, project_id, current_user.id)
    rows = (
        db.query(SavedTestCase)
        .filter(
            SavedTestCase.project_id == project_id,
            SavedTestCase.user_id == current_user.id,
        )
        .order_by(SavedTestCase.created_at.desc())
        .all()
    )
    return [
        {
            "id": r.id,
            "name": r.name,
            "category": r.category,
            "inputs": json.loads(r.input_json or "{}"),
            "expected": json.loads(r.expected_json or "null"),
            "createdAt": r.created_at,
        }
        for r in rows
    ]


@router.post("/projects/{project_id}/test-cases", status_code=status.HTTP_201_CREATED)
def create_test_case(
    project_id: int,
    payload: TestCaseCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_owned_project(db, project_id, current_user.id)
    tc = SavedTestCase(
        user_id=current_user.id,
        project_id=project_id,
        name=payload.name.strip(),
        category=payload.category,
        input_json=json.dumps(payload.inputs),
        expected_json=json.dumps(payload.expected),
    )
    db.add(tc)
    db.commit()
    db.refresh(tc)
    return {"id": tc.id, "name": tc.name, "category": tc.category}


@router.get("/executions")
def list_executions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> List[Dict[str, Any]]:
    rows = (
        db.query(ExecutionRecord)
        .filter(ExecutionRecord.user_id == current_user.id)
        .order_by(ExecutionRecord.created_at.desc())
        .limit(50)
        .all()
    )
    return [
        {
            "id": r.id,
            "projectId": r.project_id,
            "algorithmName": r.algorithm_name,
            "status": r.status,
            "steps": r.steps,
            "comparisons": r.comparisons,
            "swaps": r.swaps,
            "createdAt": r.created_at,
        }
        for r in rows
    ]


@router.post("/executions", status_code=status.HTTP_201_CREATED)
def record_execution(
    payload: ExecutionCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if payload.projectId is not None:
        _get_owned_project(db, payload.projectId, current_user.id)
    rec = ExecutionRecord(
        user_id=current_user.id,
        project_id=payload.projectId,
        algorithm_name=payload.algorithmName,
        status=payload.status,
        steps=payload.steps,
        comparisons=payload.comparisons,
        swaps=payload.swaps,
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return {"id": rec.id, "status": rec.status}
