"""SESSION 3 - The AuthRouter (the web addresses the frontend will call).

POST /auth/register  -> create account (public)
POST /auth/login     -> returns a token (public)
GET  /auth/me        -> shows who you are (needs token)
"""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import get_db
from auth_service import AuthService
from models import User

router = APIRouter(prefix="/auth", tags=["auth"])
bearer = HTTPBearer()


# Schemas: describe what data each request must contain.
class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


def get_current_user(
    creds: HTTPAuthorizationCredentials = Depends(bearer),
    db: Session = Depends(get_db),
) -> User:
    """Reusable check: reads the token, finds the user, refuses if invalid.
    Other routers will use this to protect their routes."""
    user = AuthService(db).verify_token(creds.credentials)
    if user is None:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return user


@router.post("/register")
def register(data: RegisterRequest, db: Session = Depends(get_db)):
    try:
        user = AuthService(db).register(data.name, data.email, data.password)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return {"id": user.id, "email": user.email}


@router.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    try:
        token, user = AuthService(db).login(data.email, data.password)
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))
    return {"token": token, "role": user.role.value}


@router.get("/me")
def me(user: User = Depends(get_current_user)):
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role.value,
        "permissions": user.get_permissions(),
    }
