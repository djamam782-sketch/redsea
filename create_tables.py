"""SESSION 1 - Run this ONCE to create the tables in Neon.

    python create_tables.py
"""
from database import Base, engine, SessionLocal
from models import RestaurantTable


def main():
    # Looks at all classes that inherit from Base and creates their tables.
    Base.metadata.create_all(bind=engine)
    print("Tables created.")

    # Add a few starter tables if there are none yet.
    db = SessionLocal()
    if db.query(RestaurantTable).count() == 0:
        for number, capacity, vip in [(1, 2, False), (2, 2, False), (3, 4, False),
                                      (4, 4, False), (5, 6, True), (6, 8, True)]:
            db.add(RestaurantTable(number=number, capacity=capacity, is_vip=vip))
        db.commit()
        print("Added 6 starter tables (4 standard, 2 VIP). Change them in the admin page.")
    db.close()


if __name__ == "__main__":
    main()
