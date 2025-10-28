import os, base64
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail, Attachment, FileContent, FileName, FileType, Disposition

SENDGRID_API_KEY = os.getenv("SENDGRID_API_KEY")
EMAIL_FROM = os.getenv("EMAIL_FROM")

def send_invite_email(to_email: str, subject: str, html_body: str, png_path: str | None = None) -> int:
    if not SENDGRID_API_KEY or not EMAIL_FROM:
        raise RuntimeError("SendGrid not configured (SENDGRID_API_KEY or EMAIL_FROM missing)")

    msg = Mail(from_email=EMAIL_FROM, to_emails=to_email, subject=subject, html_content=html_body)

    if png_path and os.path.exists(png_path):
        with open(png_path, "rb") as f:
            data = base64.b64encode(f.read()).decode()
        msg.attachment = Attachment(
            FileContent(data),
            FileName(os.path.basename(png_path)),
            FileType("image/png"),
            Disposition("attachment"),
        )

    sg = SendGridAPIClient(SENDGRID_API_KEY)
    resp = sg.send(msg)
    return resp.status_code
