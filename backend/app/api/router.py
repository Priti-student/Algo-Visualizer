from fastapi import APIRouter

from app.api.endpoints import ai, algorithms, auth, data_structures, health, projects, testing

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(projects.router)
api_router.include_router(algorithms.router)
api_router.include_router(data_structures.router)
api_router.include_router(ai.router)
api_router.include_router(testing.router)
