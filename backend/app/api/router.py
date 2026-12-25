from fastapi import APIRouter

from app.api.endpoints import algorithms, health

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(algorithms.router)
