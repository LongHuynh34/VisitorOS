# app/routers/me.py
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.deps import get_db, get_current_user
from app.schemas import UserOut
from app.models import User

router = APIRouter(prefix="/me", tags=["auth"])

@router.get("/", response_model=UserOut)
def get_me(user: User = Depends(get_current_user)):
    return user
