# api/app/schemas.py
from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional, Literal
from datetime import datetime

# Restrict roles to known values
Role = Literal["host", "safety_admin"]

# ---------- Auth ----------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

# ---------- Users ----------
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: Role = "host"  # default new users to host

class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: Role
    is_active: bool
    model_config = ConfigDict(from_attributes=True)  # Pydantic v2 replacement for orm_mode

# Admin-only create (explicit role allowed)
class UserCreateAdmin(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: Role = "host"

# Admin-only partial update
# (kept in sync with your admin router: no email changes there)
class UserUpdateAdmin(BaseModel):
    name: Optional[str] = None
    password: Optional[str] = None
    role: Optional[Role] = None
    is_active: Optional[bool] = None

# ---------- Invitations ----------
class InvitationCreate(BaseModel):
    visitor_name: str
    visitor_email: EmailStr
    company: Optional[str] = None
    # ISO strings from the frontend; FastAPI/Pydantic will parse into datetime
    visit_date: datetime

class InvitationOut(BaseModel):
    id: int
    visitor_name: str
    visitor_email: EmailStr
    company: Optional[str]
    visit_date: datetime
    qr_code_url: Optional[str]
    token: str
    model_config = ConfigDict(from_attributes=True)


