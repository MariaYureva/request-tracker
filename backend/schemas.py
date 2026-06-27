from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, field_validator
from models import StatusEnum, PriorityEnum


class TicketCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=120)
    description: Optional[str] = Field(None, max_length=1000)
    status: StatusEnum = StatusEnum.new
    priority: PriorityEnum = PriorityEnum.normal


class TicketStatusUpdate(BaseModel):
    status: StatusEnum


class TicketOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    status: StatusEnum
    priority: PriorityEnum
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

    @field_validator("created_at", "updated_at", mode="before")
    @classmethod
    def ensure_utc(cls, v):
        if isinstance(v, datetime):
            if v.tzinfo is None:
                from datetime import timezone
                return v.replace(tzinfo=timezone.utc)
        return v


class PaginatedTickets(BaseModel):
    items: List[TicketOut]
    total: int
    page: int
    page_size: int
    pages: int
