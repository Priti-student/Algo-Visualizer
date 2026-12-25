from fastapi import APIRouter

from app.api.endpoints import ai, algorithms, data_structures, health, testing

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(algorithms.router)
api_router.include_router(data_structures.router)
api_router.include_router(ai.router)
api_router.include_router(testing.router)
