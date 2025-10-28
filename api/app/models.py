# api/app/models.py
from __future__ import annotations

from datetime import datetime
from sqlalchemy import String, Integer, DateTime, Boolean, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

# IMPORTANT: ensure this import points to where Base is actually defined.
# If your Base is in app/db.py, keep this:
from .db import Base
# If it's in app/database.py, use:
# from .database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)

    # Keep simple string to match your current DB values ("host" / "safety_admin")
    role: Mapped[str] = mapped_column(String(50), default="host", nullable=False)

    # Present in DB; map it so queries don’t break
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="true")

    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    invitations: Mapped[list["Invitation"]] = relationship("Invitation", back_populates="created_by")


class Invitation(Base):
    __tablename__ = "invitations"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    visitor_name: Mapped[str] = mapped_column(String, nullable=False)
    visitor_email: Mapped[str] = mapped_column(String(255), nullable=False)
    company: Mapped[str | None] = mapped_column(String, nullable=True)
    visit_date: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    qr_code_url: Mapped[str | None] = mapped_column(String, nullable=True)

    # Match DB: NOT NULL with default false (we also set it in code during create)
    is_checked_in: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="false")

    token: Mapped[str | None] = mapped_column(String(255), nullable=True)  # could set unique=True if desired

    created_by_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("users.id"))
    created_by: Mapped[User] = relationship("User", back_populates="invitations")
