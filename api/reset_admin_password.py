from passlib.hash import pbkdf2_sha256
from app.db import SessionLocal
from app.models import User


db = SessionLocal()
user = db.query(User).filter(User.email == "long.huynh@graphicpkg.com").first()


if user:
    user.password_hash = pbkdf2_sha256.hash("NewStrongPassword123!")
    db.commit()
    print("Password reset successfully!")
else:
    print("User not found.")
