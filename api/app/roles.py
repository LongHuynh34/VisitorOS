# app/roles.py
from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.deps import get_db, get_current_user
from .models import User

def require_role(*allowed_roles: str):
    def _dep(user: User = Depends(get_current_user)):
        if user.role not in allowed_roles:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Forbidden")
        return user
    return _dep
