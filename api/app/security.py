import os, datetime as dt
from passlib.hash import pbkdf2_sha256
from jose import jwt

JWT_SECRET = os.getenv("JWT_SECRET", "changeme")
JWT_EXPIRE_MIN = int(os.getenv("JWT_EXPIRE_MIN", "4320"))  # 3 days

def hash_password(plain: str) -> str:
    return pbkdf2_sha256.hash(plain)

def verify_password(plain: str, hashed: str) -> bool:
    return pbkdf2_sha256.verify(plain, hashed)

def create_token(user) -> str:
    now = dt.datetime.utcnow()
    payload = {
        "sub": str(user.id),
        "email": user.email,
        "role": getattr(user, "role", "host"),
        "iat": int(now.timestamp()),
        "exp": int((now + dt.timedelta(minutes=JWT_EXPIRE_MIN)).timestamp()),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

