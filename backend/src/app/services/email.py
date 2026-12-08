import os
import smtplib
from pathlib import Path
from email.message import EmailMessage
from dotenv import load_dotenv

backend_directory = Path(__file__).resolve().parents[3]
load_dotenv(backend_directory / ".env", override=True)

SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USERNAME = os.getenv("SMTP_USERNAME")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")
SMTP_FROM = os.getenv("SMTP_FROM", SMTP_USERNAME)


def send_email(
    recipient: str,
    subject: str,
    body: str,
) -> None:
    if not SMTP_USERNAME or not SMTP_PASSWORD:
        print(
            f"Email not sent because SMTP credentials are missing: "
            f"{recipient} - {subject}"
        )
        return

    message = EmailMessage()
    message["From"] = SMTP_FROM
    message["To"] = recipient
    message["Subject"] = subject
    message.set_content(body)

    with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
        server.starttls()
        server.login(SMTP_USERNAME, SMTP_PASSWORD)
        server.send_message(message)