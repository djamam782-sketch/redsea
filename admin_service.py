"""The AdminService (what only an admin is allowed to do)."""
from sqlalchemy.orm import Session
from models import (
    User, UserStatus, Role, RestaurantTable, TableStatus, Reservation,
)


class AdminService:
    def __init__(self, db: Session):
        self.db = db

    def all_reservations(self):
        return self.db.query(Reservation).order_by(Reservation.date_time).all()

    def all_users(self):
        return self.db.query(User).order_by(User.id).all()

    def set_user_status(self, admin: User, user_id: int, status: UserStatus):
        if admin.id == user_id:
            raise ValueError("You cannot change your own status")
        user = self.db.get(User, user_id)
        if user is None:
            raise ValueError("User not found")
        user.status = status
        self.db.commit()
        return user

    def set_user_role(self, admin: User, user_id: int, role: Role):
        if admin.id == user_id:
            raise ValueError("You cannot change your own role")
        user = self.db.get(User, user_id)
        if user is None:
            raise ValueError("User not found")
        user.role = role
        self.db.commit()
        return user

    def add_tables_bulk(self, count: int, capacity: int, is_vip: bool = False):
        """Create `count` tables in a row, numbered after the highest existing number."""
        if not 1 <= count <= 100:
            raise ValueError("Count must be between 1 and 100")
        if capacity < 1:
            raise ValueError("Capacity must be at least 1")
        last = self.db.query(RestaurantTable.number).order_by(
            RestaurantTable.number.desc()).first()
        start = (last[0] if last else 0) + 1
        tables = [RestaurantTable(number=start + i, capacity=capacity, is_vip=is_vip)
                  for i in range(count)]
        self.db.add_all(tables)
        self.db.commit()
        for t in tables:
            self.db.refresh(t)
        return tables

    def add_table(self, number: int, capacity: int, is_vip: bool = False):
        if capacity < 1:
            raise ValueError("Capacity must be at least 1")
        exists = self.db.query(RestaurantTable).filter(
            RestaurantTable.number == number).first()
        if exists:
            raise ValueError("A table with this number already exists")
        table = RestaurantTable(number=number, capacity=capacity, is_vip=is_vip)
        self.db.add(table)
        self.db.commit()
        self.db.refresh(table)
        return table

    def update_table(self, table_id: int, capacity: int | None,
                     status: TableStatus | None, is_vip: bool | None):
        table = self.db.get(RestaurantTable, table_id)
        if table is None:
            raise ValueError("Table not found")
        if capacity is not None:
            if capacity < 1:
                raise ValueError("Capacity must be at least 1")
            table.capacity = capacity
        if status is not None:
            table.status = status
        if is_vip is not None:
            table.is_vip = is_vip
        self.db.commit()
        return table
