"""The AdminRouter. Every route here needs an ADMIN token.

GET  /admin/reservations     -> all reservations of all users
GET  /admin/users            -> all users
PUT  /admin/users/{id}       -> suspend or reactivate a user
PUT  /admin/users/{id}/role  -> make a user USER or ADMIN
POST /admin/tables/bulk      -> create N tables at once (count, capacity, is_vip)
POST /admin/tables           -> add a table (is_vip true/false)
PUT  /admin/tables/{id}      -> change capacity, service status or VIP flag
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import get_db
from models import User, Role, UserStatus, TableStatus
from auth_router import get_current_user
from admin_service import AdminService

router = APIRouter(prefix="/admin", tags=["admin"])


def require_admin(user: User = Depends(get_current_user)) -> User:
    """Like get_current_user, but also refuses anyone who is not an ADMIN."""
    if user.role != Role.ADMIN:
        raise HTTPException(status_code=403, detail="Admins only")
    return user


class UserStatusRequest(BaseModel):
    status: UserStatus          # "ACTIVE" or "SUSPENDED"


class UserRoleRequest(BaseModel):
    role: Role                  # "USER" or "ADMIN"


class BulkTablesRequest(BaseModel):
    count: int                  # how many tables to create
    capacity: int
    is_vip: bool = False        # false = standard, true = VIP


class NewTableRequest(BaseModel):
    number: int
    capacity: int
    is_vip: bool = False


class UpdateTableRequest(BaseModel):
    capacity: int | None = None
    status: TableStatus | None = None   # "AVAILABLE" or "OUT_OF_SERVICE"
    is_vip: bool | None = None


def table_to_dict(t):
    return {"id": t.id, "number": t.number, "capacity": t.capacity,
            "status": t.status.value, "is_vip": t.is_vip}


@router.get("/reservations")
def all_reservations(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return [
        {
            "id": r.id,
            "user_id": r.user_id,
            "user_email": r.user.email,
            "table_number": r.table.number,
            "date_time": r.date_time.isoformat(),
            "party_size": r.party_size,
            "status": r.status.value,
        }
        for r in AdminService(db).all_reservations()
    ]


@router.get("/users")
def all_users(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return [
        {"id": u.id, "name": u.name, "email": u.email,
         "role": u.role.value, "status": u.status.value}
        for u in AdminService(db).all_users()
    ]


@router.put("/users/{user_id}")
def set_user_status(
    user_id: int,
    data: UserStatusRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    try:
        user = AdminService(db).set_user_status(admin, user_id, data.status)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return {"id": user.id, "email": user.email, "status": user.status.value}


@router.put("/users/{user_id}/role")
def set_user_role(
    user_id: int,
    data: UserRoleRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    try:
        user = AdminService(db).set_user_role(admin, user_id, data.role)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return {"id": user.id, "email": user.email, "role": user.role.value}


@router.post("/tables/bulk")
def add_tables_bulk(
    data: BulkTablesRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    try:
        tables = AdminService(db).add_tables_bulk(data.count, data.capacity, data.is_vip)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return [table_to_dict(t) for t in tables]


@router.post("/tables")
def add_table(
    data: NewTableRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    try:
        t = AdminService(db).add_table(data.number, data.capacity, data.is_vip)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return table_to_dict(t)


@router.put("/tables/{table_id}")
def update_table(
    table_id: int,
    data: UpdateTableRequest,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    try:
        t = AdminService(db).update_table(table_id, data.capacity, data.status, data.is_vip)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return table_to_dict(t)
