"""Generates a fresh VAPID keypair for Web Push.

Run once per environment (e.g. once for prod) and copy the two printed
lines into that environment's .env:

    python scripts/generate_vapid_keys.py
"""

import base64

from py_vapid import Vapid02


def main() -> None:
    v = Vapid02()
    v.generate_keys()

    private_raw = v.private_key.private_numbers().private_value.to_bytes(32, "big")
    private_b64 = base64.urlsafe_b64encode(private_raw).rstrip(b"=").decode()

    pub = v.public_key.public_numbers()
    public_raw = b"\x04" + pub.x.to_bytes(32, "big") + pub.y.to_bytes(32, "big")
    public_b64 = base64.urlsafe_b64encode(public_raw).rstrip(b"=").decode()

    print(f"VAPID_PRIVATE_KEY={private_b64}")
    print(f"VAPID_PUBLIC_KEY={public_b64}")


if __name__ == "__main__":
    main()
