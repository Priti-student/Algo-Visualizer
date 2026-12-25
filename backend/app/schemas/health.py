from datetime import datetime
from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str
    app_name: str
    version: str
    environment: str
    database: str
    timestamp: datetime


class SystemInfoResponse(BaseModel):
    app_name: str
    version: str
    environment: str
    api_prefix: str
    database_dialect: str
    status: str
