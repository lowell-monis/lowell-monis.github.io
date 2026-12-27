"""send_contact_email.py — Called by the GitHub Actions contact-form workflow."""

import email.mime.text
import email.utils
import json
import os
import smtplib
import sys


def main():
    smtp_user = os.environ.get("SMTP_USER", "")
    smtp_pass = os.environ.get("SMTP_PASS", "")
    smtp_host = os.environ.get("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.environ.get("SMTP_PORT", "587"))
    to_email  = os.environ.get("TO_EMAIL", "")

    # This repo is public and so are its logs
    # Read the message from the event file and never print it
    with open(os.environ["GITHUB_EVENT_PATH"], encoding="utf-8") as f:
        payload = json.load(f).get("client_payload") or {}
    name      = " ".join(str(payload.get("name", "")).split())
    sender    = " ".join(str(payload.get("email", "")).split())
    message   = str(payload.get("message", ""))

    missing = [k for k, v in {
        "SMTP_USER": smtp_user, "SMTP_PASS": smtp_pass,
        "TO_EMAIL": to_email, "name": name,
        "email": sender, "message": message,
    }.items() if not v]

    if missing:
        print(f"Missing values: {', '.join(missing)}", file=sys.stderr)
        sys.exit(1)

    msg = email.mime.text.MIMEText(
        f"From: {name} <{sender}>\n\n{message}", "plain", "utf-8"
    )
    msg["Subject"]  = f"You have a message from {name} via your website"
    msg["From"]     = smtp_user
    msg["To"]       = to_email
    msg["Reply-To"] = email.utils.formataddr((name, sender))

    with smtplib.SMTP(smtp_host, smtp_port) as smtp:
        smtp.ehlo()
        smtp.starttls()
        smtp.login(smtp_user, smtp_pass)
        smtp.send_message(msg)

    print("Email sent")


if __name__ == "__main__":
    main()
