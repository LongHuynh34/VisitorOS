# seed_admin.py
import os
from passlib.hash import pbkdf2_sha256
from app.db import SessionLocal
from app.models import User


def main():
    email = os.getenv("SEED_ADMIN_EMAIL", "long.huynh@graphicpkg.com")
    name = os.getenv("SEED_ADMIN_NAME", "Long Huynh")
    password = os.getenv("SEED_ADMIN_PASSWORD", "IAmSuperAwesome34!")


    db = SessionLocal()
    try:
        u = db.query(User).filter(User.email == email).first()
        if u:
            # update existing admin's password & role
            u.password_hash = pbkdf2_sha256.hash(password)
            u.role = "safety_admin"
            u.is_active = True
            db.commit()
            print("Updated admin:", email)
        else:
            # create new admin
            u = User(
                email=email,
                name=name,
                role="safety_admin",
                is_active=True,
                password_hash=pbkdf2_sha256.hash(password),
            )
            db.add(u)
            db.commit()
            print("Seeded admin:", email)
    finally:
        db.close()


if __name__ == "__main__":
    main()
