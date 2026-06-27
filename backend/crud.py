import math
from typing import Optional
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from sqlalchemy import or_, case, asc, desc
from models import Ticket, StatusEnum, PriorityEnum
from schemas import TicketCreate, TicketStatusUpdate


PRIORITY_ORDER = case(
    (Ticket.priority == PriorityEnum.high, 3),
    (Ticket.priority == PriorityEnum.normal, 2),
    (Ticket.priority == PriorityEnum.low, 1),
    else_=0,
)


def create_ticket(db: Session, data: TicketCreate) -> Ticket:
    now = datetime.now(timezone.utc)
    ticket = Ticket(
        title=data.title,
        description=data.description,
        status=data.status,
        priority=data.priority,
        created_at=now,
        updated_at=now,
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return ticket


def get_tickets(
    db: Session,
    search: Optional[str] = None,
    status: Optional[StatusEnum] = None,
    priority: Optional[PriorityEnum] = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
    page: int = 1,
    page_size: int = 20,
):
    query = db.query(Ticket)

    if search:
        pattern = f"%{search}%"
        query = query.filter(
            or_(
                Ticket.title.ilike(pattern),
                Ticket.description.ilike(pattern),
            )
        )

    if status:
        query = query.filter(Ticket.status == status)

    if priority:
        query = query.filter(Ticket.priority == priority)

    if sort_by == "priority":
        order_col = PRIORITY_ORDER
    else:
        order_col = Ticket.created_at

    if sort_order == "asc":
        query = query.order_by(asc(order_col))
    else:
        query = query.order_by(desc(order_col))

    total = query.count()
    pages = math.ceil(total / page_size) if page_size > 0 else 1
    items = query.offset((page - 1) * page_size).limit(page_size).all()

    return items, total, pages


def get_ticket(db: Session, ticket_id: int) -> Optional[Ticket]:
    return db.query(Ticket).filter(Ticket.id == ticket_id).first()


def update_ticket_status(db: Session, ticket: Ticket, data: TicketStatusUpdate) -> Ticket:
    ticket.status = data.status
    ticket.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(ticket)
    return ticket


def delete_ticket(db: Session, ticket: Ticket) -> None:
    db.delete(ticket)
    db.commit()
