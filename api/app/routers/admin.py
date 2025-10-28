# app/routers/admin.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from passlib.hash import pbkdf2_sha256
from typing import List

from app.deps import get_db, get_current_user, require_role
from app.models import User
from app.schemas import (
    UserCreateAdmin,
    UserUpdateAdmin,
    UserOut,
)

router = APIRouter(prefix="/admin", tags=["admin"])

# Only safety_admin can use these endpoints
SafetyAdmin = require_role("safety_admin")

@router.get("/users", response_model=List[UserOut])
def list_users(db: Session = Depends(get_db), _: User = Depends(SafetyAdmin)):
    return db.query(User).order_by(User.id).all()

@router.post("/users", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(body: UserCreateAdmin, db: Session = Depends(get_db), _: User = Depends(SafetyAdmin)):
    # unique email check
    if db.query(User).filter(User.email == body.email).first():
        raise HTTPException(status_code=400, detail="Email already exists")

    hashed = pbkdf2_sha256.hash(body.password)
    user = User(
        name=body.name,
        email=body.email,
        password_hash=hashed,
        role=body.role,          # validated by schema Literal
        is_active=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

# --- small request bodies for partial updates ---
from pydantic import BaseModel
from typing import Literal

class RoleChange(BaseModel):
    role: Literal["host", "safety_admin"]

class ActiveChange(BaseModel):
    is_active: bool

@router.patch("/users/{user_id}/role", response_model=UserOut)
def update_role(
    user_id: int,
    body: RoleChange,
    db: Session = Depends(get_db),
    _: User = Depends(SafetyAdmin),
):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.role = body.role
    db.commit()
    db.refresh(user)
    return user

@router.patch("/users/{user_id}/active", response_model=UserOut)
def set_active(
    user_id: int,
    body: ActiveChange,
    db: Session = Depends(get_db),
    _: User = Depends(SafetyAdmin),
):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = body.is_active
    db.commit()
    db.refresh(user)
    return user

@router.patch("/users/{user_id}", response_model=UserOut)
def update_user(
    user_id: int,
    body: UserUpdateAdmin,
    db: Session = Depends(get_db),
    _: User = Depends(SafetyAdmin),
):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # apply partial changes
    if body.name is not None:
        user.name = body.name
    if body.role is not None:
        # optional: enforce allowed values here even though schema already does
        if body.role not in ("host", "safety_admin"):
            raise HTTPException(status_code=400, detail="Invalid role")
        user.role = body.role
    if body.is_active is not None:
        user.is_active = body.is_active
    if body.password is not None and body.password != "":
        user.password_hash = pbkdf2_sha256.hash(body.password)

    db.commit()
    db.refresh(user)
    return user

from fastapi import Response

@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(SafetyAdmin),
):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    # 204 has no body
    return Response(status_code=status.HTTP_204_NO_CONTENT)
