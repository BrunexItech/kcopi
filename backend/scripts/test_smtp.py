"""One-off SMTP credential test. Run this yourself in your own terminal
(not through Claude) so it has real internet access:

    cd backend && source venv/bin/activate && python scripts/test_smtp.py

Reads EMAIL_ADDRESS / EMAIL_APP_PASSWORD from backend/.env and tries to log
into Gmail's SMTP server. Prints SUCCESS or the exact error — never prints
the password itself.
"""

import os
import smtplib
from dotenv import load_dotenv

load_dotenv()

address = os.environ.get("EMAIL_ADDRESS")
password = os.environ.get("EMAIL_APP_PASSWORD")

print(f"Testing login as: {address}")

try:
    with smtplib.SMTP("smtp.gmail.com", 587, timeout=15) as server:
        server.starttls()
        server.login(address, password)
    print("SUCCESS: credentials are valid.")
except Exception as exc:
    print(f"FAILED: {exc}")
