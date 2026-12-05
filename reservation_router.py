"""The ReservationRouter (web addresses for booking).

GET /tables                   -> all tables with FREE / RESERVED state
GET /tables/available         -> free tables for a date/time and party size
POST /reservations            -> book a table (needs token)
GET /reservations/me          -> list my reservations (needs token)
PUT /reservations/{id}/cancel -> cancel a reservation (needs token)
"""
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database import get_db
from models import User
from auth_router import get_current_user
from reservation_service import RestaurantService

router = APIRouter(tags=["reservations"])


class BookingRequest(BaseModel):
    table_id: int
    date_time: datetime  # example: 2026-12-05T20:00:00
    party_size: int


def reservation_to_dict(r):
    return {
        "id": r.id,
        "table_id": r.table_id,
        "table_number": r.table.number,
        "date_time": r.date_time.isoformat(),
        "party_size": r.party_size,
        "status": r.status.value,
    }


@router.get("/tables/available")
def available_tables(
    date_time: datetime,
    party_size: int,
    vip: bool | None = None,   # optional: true = only VIP, false = only normal
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    date_time = date_time.replace(tzinfo=None)
    tables = RestaurantService(db).find_available_tables(date_time, party_size, vip)
    return [{"id": t.id, "number": t.number, "capacity": t.capacity,
             "is_vip": t.is_vip} for t in tables]


@router.get("/tables")
def all_tables(
    date_time: datetime,
    db: Session = Depends(get_db),
):
    return RestaurantService(db).tables_with_status(date_time.replace(tzinfo=None))


@router.post("/reservations")
def book(
    data: BookingRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        r = RestaurantService(db).book(
            user, data.table_id, data.date_time.replace(tzinfo=None), data.party_size
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return reservation_to_dict(r)


@router.get("/reservations/me")
def my_reservations(
    user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    return [reservation_to_dict(r) for r in RestaurantService(db).my_reservations(user)]


@router.put("/reservations/{reservation_id}/cancel")
def cancel(
    reservation_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        r = RestaurantService(db).cancel(user, reservation_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return reservation_to_dict(r)
