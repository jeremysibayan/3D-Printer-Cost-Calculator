from unittest.mock import MagicMock, patch

from app.services import email


def test_send_email_skips_when_credentials_are_missing(
    monkeypatch,
    capsys,
):
    monkeypatch.setattr(email, "SMTP_USERNAME", None)
    monkeypatch.setattr(email, "SMTP_PASSWORD", None)

    email.send_email(
        "recipient@example.com",
        "Test subject",
        "Test body",
    )

    output = capsys.readouterr().out

    assert "SMTP credentials are missing" in output


def test_send_email_sends_message(monkeypatch):
    monkeypatch.setattr(
        email,
        "SMTP_USERNAME",
        "sender@example.com",
    )
    monkeypatch.setattr(
        email,
        "SMTP_PASSWORD",
        "test-password",
    )
    monkeypatch.setattr(
        email,
        "SMTP_FROM",
        "sender@example.com",
    )

    fake_server = MagicMock()
    fake_server.__enter__.return_value = fake_server

    with patch(
        "app.services.email.smtplib.SMTP",
        return_value=fake_server,
    ) as smtp_class:
        email.send_email(
            "recipient@example.com",
            "Test subject",
            "Test body",
        )

    smtp_class.assert_called_once_with(
        email.SMTP_HOST,
        email.SMTP_PORT,
    )
    fake_server.starttls.assert_called_once()
    fake_server.login.assert_called_once_with(
        "sender@example.com",
        "test-password",
    )
    fake_server.send_message.assert_called_once()

    sent_message = fake_server.send_message.call_args.args[0]

    assert sent_message["To"] == "recipient@example.com"
    assert sent_message["Subject"] == "Test subject"