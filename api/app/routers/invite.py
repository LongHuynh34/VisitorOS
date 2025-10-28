import os, uuid, qrcode
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.deps import get_db, get_current_user, require_role
from app.models import Invitation, User
from app.schemas import InvitationCreate, InvitationOut
from app.emailer import send_invite_email

router = APIRouter(prefix="/invite", tags=["invitations"])

STATIC_DIR = os.path.join(os.getcwd(), "static", "qrcodes")
os.makedirs(STATIC_DIR, exist_ok=True)

def make_qr(url: str, token: str) -> str:
    img = qrcode.make(url)
    path = os.path.join(STATIC_DIR, f"{token}.png")
    img.save(path)
    return path

@router.post("/", response_model=InvitationOut)
def create_invitation(
    data: InvitationCreate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    token = str(uuid.uuid4())

    backend_base = os.getenv("APP_BASE_URL", "http://localhost:8000")
    checkin_url = f"{backend_base}/api/invite/checkin/{token}"

    png_path = make_qr(checkin_url, token)

    invite = Invitation(
        visitor_name=data.visitor_name,
        visitor_email=data.visitor_email,
        company=data.company,
        visit_date=data.visit_date,
        token=token,
        qr_code_url=f"/static/qrcodes/{token}.png",
        created_by_id=user.id,
    )
    db.add(invite)
    db.commit()
    db.refresh(invite)

    # public link for email (front-end route)
    frontend = os.getenv("FRONTEND_BASE_URL", "http://localhost:5173")
    public_url = f"{frontend}/checkin/{token}"

    subject = f"Visitor Invitation for {data.visitor_name}"
    html = f"""
    <p>Hello {data.visitor_name},</p>
    <p>You have been invited to visit our facility.</p>
    <p>Your check-in link: <a href="{public_url}">{public_url}</a></p>
    <p>You can also scan the attached QR when you arrive.</p>
    """
    try:
        status_code = send_invite_email(data.visitor_email, subject, html, png_path)
        if status_code != 202:
            print(f"[Email] Not accepted by SendGrid status={status_code}")
    except Exception as e:
        print("[Email error]", e)

    return invite

@router.get("/active", response_model=list[InvitationOut])
def list_active(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(Invitation).filter(Invitation.is_checked_in == False).all()

@router.get("/mine", response_model=list[InvitationOut])
def list_mine(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return db.query(Invitation).filter(Invitation.created_by_id == user.id).all()

@router.post("/resend/{invite_id}")
def resend(invite_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    inv = db.query(Invitation).get(invite_id)
    if not inv:
        raise HTTPException(status_code=404, detail="Invite not found")
    frontend = os.getenv("FRONTEND_BASE_URL", "http://localhost:5173")
    public_url = f"{frontend}/checkin/{inv.token}"
    subject = f"Visitor Invitation for {inv.visitor_name}"
    html = f"<p>Check-in link: <a href='{public_url}'>{public_url}</a></p>"
    try:
        status_code = send_invite_email(inv.visitor_email, subject, html, None)
        if status_code != 202:
            print(f"[Email] Not accepted status={status_code}")
    except Exception as e:
        print("[Email error]", e)
    return {"ok": True}

@router.delete("/{invite_id}", status_code=status.HTTP_204_NO_CONTENT)
def cancel(invite_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    inv = db.query(Invitation).get(invite_id)
    if not inv:
        raise HTTPException(status_code=404, detail="Invite not found")
    db.delete(inv)
    db.commit()
    return None

@router.get("/checkin/{token}")
def checkin(token: str, db: Session = Depends(get_db)):
    inv = db.query(Invitation).filter(Invitation.token == token).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Invite not found")
    inv.is_checked_in = True
    db.commit()
    return {"ok": True, "message": f"Checked in {inv.visitor_name}"}
