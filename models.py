"""The models (Python classes = database tables).

Each class becomes one table in Neon. Each attribute becomes a column.
NEW: RestaurantTable.is_vip (True/False) - a simple VIP flag.
"""
import enum
from datetime import datetime
from sqlalchemy import String, Integer, Boolean, ForeignKey, DateTime, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from database import Base


class Role(enum.Enum):
    USER = "USER"
    ADMIN = "ADMIN"


class UserStatus(enum.Enum):
    ACTIVE = "ACTIVE"
    SUSPENDED = "SUSPENDED"


class TableStatus(enum.Enum):
    AVAILABLE = "AVAILABLE"
    OUT_OF_SERVICE = "OUT_OF_SERVICE"


class ReservationStatus(enum.Enum):
    PENDING = "PENDING"
    CONFIRMED = "CONFIRMED"
    CANCELLED = "CANCELLED"


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(255), unique=True)  # no duplicates
    password_hash: Mapped[str] = mapped_column(String(255))       # never the real password
    role: Mapped[Role] = mapped_column(Enum(Role), default=Role.USER)
    status: Mapped[UserStatus] = mapped_column(Enum(UserStatus), default=UserStatus.ACTIVE)

    reservations: Mapped[list["Reservation"]] = relationship(back_populates="user")

    def get_permissions(self) -> list[str]:
        """What this user is allowed to do, based on their role."""
        if self.role == Role.ADMIN:
            return ["view_all_reservations", "manage_tables", "suspend_users"]
        return ["make_reservation", "cancel_reservation"]


class RestaurantTable(Base):
    # Named RestaurantTable so it doesn't clash with SQLAlchemy's own "Table".
    __tablename__ = "tables"

    id: Mapped[int] = mapped_column(primary_key=True)
    number: Mapped[int] = mapped_column(Integer, unique=True)
    capacity: Mapped[int] = mapped_column(Integer)
    status: Mapped[TableStatus] = mapped_column(Enum(TableStatus), default=TableStatus.AVAILABLE)
    is_vip: Mapped[bool] = mapped_column(Boolean, default=False)  # NEW: True = VIP table

    reservations: Mapped[list["Reservation"]] = relationship(back_populates="table")


class Reservation(Base):
    __tablename__ = "reservations"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    table_id: Mapped[int] = mapped_column(ForeignKey("tables.id"))
    date_time: Mapped[datetime] = mapped_column(DateTime)
    party_size: Mapped[int] = mapped_column(Integer)
    status: Mapped[ReservationStatus] = mapped_column(
        Enum(ReservationStatus), default=ReservationStatus.PENDING
    )

    user: Mapped["User"] = relationship(back_populates="reservations")
    table: Mapped["RestaurantTable"] = relationship(back_populates="reservations")
