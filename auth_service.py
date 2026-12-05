"""The AuthService (the 'brain' for accounts and passwords)."""
import os
from datetime import datetime, timedelta, timezone
import bcrypt
import jwt
from sqlalchemy.orm import Session
from models import User, Role, UserStatus

SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-change-me")
ALGORITHM = "HS256"
TOKEN_HOURS = 2


class AuthService:
    def __init__(self, db: Session):
        self.db = db

    # ---- passwords ----
    def hash_password(self, password: str) -> str:
        return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

    def verify_password(self, password: str, password_hash: str) -> bool:
        return bcrypt.checkpw(password.encode(), password_hash.encode())

    # ---- tokens ----
    def generate_token(self, user: User) -> str:
        payload = {
            "sub": str(user.id),
            "role": user.role.value,
            "exp": datetime.now(timezone.utc) + timedelta(hours=TOKEN_HOURS),
        }
        return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

    def verify_token(self, token: str) -> User | None:
        try:
            data = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        except jwt.PyJWTError:
            return None
        user = self.db.get(User, int(data["sub"]))
        if user is None or user.status != UserStatus.ACTIVE:
            return None
        return user

    # ---- register / login ----
    def register(self, name: str, email: str, password: str) -> User:
        if self.db.query(User).filter(User.email == email).first():
            raise ValueError("Email already registered")
        user = User(
            name=name,
            email=email,
            password_hash=self.hash_password(password),
            role=Role.USER,
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user

    def login(self, email: str, password: str) -> tuple[str, User]:
        user = self.db.query(User).filter(User.email == email).first()
        if user is None or not self.verify_password(password, user.password_hash):
            raise ValueError("Wrong email or password")
        if user.status != UserStatus.ACTIVE:
            raise PermissionError("Account is suspended")
        return self.generate_token(user), user
