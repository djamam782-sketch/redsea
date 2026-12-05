"""Check or reset a password WITHOUT touching anything else in the database.

Put this file next to main.py, then run one of these:

    py reset_password.py check djama@gmail.com MyPassword
        -> tells you if that password is the right one for that email

    py reset_password.py reset djama@gmail.com NewPassword123
        -> saves a new password for that email (accounts, tables and
           reservations are not changed)

    py reset_password.py role djama@gmail.com ADMIN
        -> makes that account ADMIN (or USER). Use this for the first admin.
"""
import sys
from dotenv import load_dotenv
load_dotenv()

from database import SessionLocal
from models import User
from auth_service import AuthService


def main():
    if len(sys.argv) != 4 or sys.argv[1] not in ("check", "reset", "role"):
        print(__doc__)
        return
    action, email, password = sys.argv[1], sys.argv[2].strip(), sys.argv[3]

    db = SessionLocal()
    try:
        service = AuthService(db)
        user = db.query(User).filter(User.email == email).first()

        if user is None:
            print(f"No account with the email '{email}'. Emails in the database:")
            for u in db.query(User).order_by(User.id).all():
                print("  -", u.email)
            return

        if action == "check":
            if service.verify_password(password, user.password_hash):
                print(f"OK: this is the right password for {email}.")
            else:
                print(f"WRONG: this is not the password for {email}.")
            print(f"Role: {user.role.value}, status: {user.status.value}")
            if user.status.value != "ACTIVE":
                print("This account is SUSPENDED, so login is refused even with the right password.")
        elif action == "role":
            from models import Role
            new_role = password.upper()
            if new_role not in ("ADMIN", "USER"):
                print("Role must be ADMIN or USER.")
                return
            user.role = Role[new_role]
            db.commit()
            print(f"Done. {email} is now {new_role}.")
        else:
            user.password_hash = service.hash_password(password)
            db.commit()
            print(f"Done. {email} can now log in with the new password.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
