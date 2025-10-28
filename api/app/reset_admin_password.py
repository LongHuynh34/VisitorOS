# reset_admin_password.py  (place this in the api/ folder next to app/, .env)
from pathlib import Path
from dotenv import load_dotenv
from passlib.hash import pbkdf2_sha256


# Load .env from the api folder
api_root = Path(__file__).resolve().parent
load_dotenv(api_root / ".env")


# Now we can import DB bits (they read DATABASE_URL from env)
from app.db import SessionLocal
from app.models import User


def main():
    email = "long.huynh@graphicpkg.com"
    new_password = "IAmSuperAwesome34!"   # you can change this


    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).first()
        if not user:
            print(f"User not found: {email}")
            return
        user.password_hash = pbkdf2_sha256.hash(new_password)
        db.commit()
        print(f"Password reset OK for {email}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
