"""The RestaurantService (the 'brain' for tables and bookings)."""
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from models import (
    User, Role, RestaurantTable, Reservation,
    ReservationStatus, TableStatus,
)

# A booking blocks its table for 2 hours.
DURATION = timedelta(hours=2)


class RestaurantService:
    def __init__(self, db: Session):
        self.db = db

    def _is_free(self, table_id: int, date_time: datetime) -> bool:
        """True if no active reservation on this table overlaps this time."""
        clash = (
            self.db.query(Reservation)
            .filter(
                Reservation.table_id == table_id,
                Reservation.status != ReservationStatus.CANCELLED,
                Reservation.date_time > date_time - DURATION,
                Reservation.date_time < date_time + DURATION,
            )
            .first()
        )
        return clash is None

    def find_available_tables(self, date_time: datetime, party_size: int,
                              vip: bool | None = None):
        """Tables in service, big enough, and free at that time.
        vip=True -> only VIP tables, vip=False -> only normal ones, None -> all."""
        query = self.db.query(RestaurantTable).filter(
            RestaurantTable.status == TableStatus.AVAILABLE,
            RestaurantTable.capacity >= party_size,
        )
        if vip is not None:
            query = query.filter(RestaurantTable.is_vip == vip)
        tables = query.order_by(RestaurantTable.capacity, RestaurantTable.number).all()
        return [t for t in tables if self._is_free(t.id, date_time)]

    def tables_with_status(self, date_time: datetime):
        """ALL tables, each marked FREE, RESERVED or OUT_OF_SERVICE."""
        tables = self.db.query(RestaurantTable).order_by(RestaurantTable.number).all()
        result = []
        for t in tables:
            if t.status != TableStatus.AVAILABLE:
                state = "OUT_OF_SERVICE"
            elif not self._is_free(t.id, date_time):
                state = "RESERVED"
            else:
                state = "FREE"
            result.append({"id": t.id, "number": t.number, "capacity": t.capacity,
                           "is_vip": t.is_vip, "state": state})
        return result

    def book(self, user: User, table_id: int, date_time: datetime, party_size: int):
        if date_time <= datetime.now():
            raise ValueError("The date and time must be in the future")

        # with_for_update() locks this table row until we commit, so two people
        # booking the same table at the same moment can't both succeed.
        table = (
            self.db.query(RestaurantTable)
            .filter(RestaurantTable.id == table_id)
            .with_for_update()
            .first()
        )
        if table is None or table.status != TableStatus.AVAILABLE:
            raise ValueError("Table not found or not in service")
        if party_size < 1 or party_size > table.capacity:
            raise ValueError(f"This table seats {table.capacity} people at most")
        if not self._is_free(table_id, date_time):
            raise ValueError("This table is already booked around that time")

        reservation = Reservation(
            user_id=user.id,
            table_id=table_id,
            date_time=date_time,
            party_size=party_size,
            status=ReservationStatus.CONFIRMED,
        )
        self.db.add(reservation)
        self.db.commit()
        self.db.refresh(reservation)
        return reservation

    def my_reservations(self, user: User):
        return (
            self.db.query(Reservation)
            .filter(Reservation.user_id == user.id)
            .order_by(Reservation.date_time)
            .all()
        )

    def cancel(self, user: User, reservation_id: int):
        reservation = self.db.get(Reservation, reservation_id)
        if reservation is None:
            raise ValueError("Reservation not found")
        # You can only cancel your own booking (admins can cancel any).
        if reservation.user_id != user.id and user.role != Role.ADMIN:
            raise PermissionError("This is not your reservation")
        reservation.status = ReservationStatus.CANCELLED
        self.db.commit()
        return reservation
