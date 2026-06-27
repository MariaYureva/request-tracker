from typing import Optional
from fastapi import FastAPI, Depends, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import models
import crud
import schemas
import auth
from database import engine, get_db
from models import StatusEnum, PriorityEnum

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Request Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/tickets", response_model=schemas.TicketOut, status_code=status.HTTP_201_CREATED)
def create_ticket(
    data: schemas.TicketCreate,
    db: Session = Depends(get_db),
    _user: Optional[str] = Depends(auth.get_current_user),
):
    return crud.create_ticket(db, data)


@app.get("/api/tickets", response_model=schemas.PaginatedTickets)
def list_tickets(
    search: Optional[str] = Query(None),
    status: Optional[StatusEnum] = Query(None),
    priority: Optional[PriorityEnum] = Query(None),
    sort_by: str = Query("created_at", pattern="^(created_at|priority)$"),
    sort_order: str = Query("desc", pattern="^(asc|desc)$"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    _user: Optional[str] = Depends(auth.get_current_user),
):
    items, total, pages = crud.get_tickets(
        db,
        search=search,
        status=status,
        priority=priority,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size,
    )
    return schemas.PaginatedTickets(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@app.patch("/api/tickets/{ticket_id}/status", response_model=schemas.TicketOut)
def update_ticket_status(
    ticket_id: int,
    data: schemas.TicketStatusUpdate,
    db: Session = Depends(get_db),
    _user: Optional[str] = Depends(auth.get_current_user),
):
    ticket = crud.get_ticket(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ticket not found")
    if ticket.status == StatusEnum.done:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot change status of a completed ticket",
        )
    return crud.update_ticket_status(db, ticket, data)


@app.delete("/api/tickets/{ticket_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ticket(
    ticket_id: int,
    db: Session = Depends(get_db),
    _admin: str = Depends(auth.require_admin),
):
    ticket = crud.get_ticket(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ticket not found")
    if ticket.status == StatusEnum.done:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete a completed ticket",
        )
    crud.delete_ticket(db, ticket)
