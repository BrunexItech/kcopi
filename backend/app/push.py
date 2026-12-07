import json
import logging
import os

from pywebpush import webpush, WebPushException

from .database import SessionLocal
from .models import PushSubscription

logger = logging.getLogger(__name__)

VAPID_PRIVATE_KEY = os.environ.get("VAPID_PRIVATE_KEY", "")
VAPID_PUBLIC_KEY = os.environ.get("VAPID_PUBLIC_KEY", "")
VAPID_SUBJECT = os.environ.get("VAPID_SUBJECT", "mailto:kcopi.info@gmail.com")


def send_push_to_admins(title: str, body: str, url: str = "/admin/enquiries") -> None:
    """Runs as a background task, so it opens its own DB session rather than
    reusing the request's (which is closed by the time this runs). Never
    raises — a push failure must not affect the enquiry that triggered it.
    """
    if not VAPID_PRIVATE_KEY:
        logger.warning("Push not sent (VAPID_PRIVATE_KEY not set): %s", title)
        return

    payload = json.dumps({"title": title, "body": body, "url": url})
    db = SessionLocal()
    try:
        subscriptions = db.query(PushSubscription).all()
        for sub in subscriptions:
            try:
                webpush(
                    subscription_info={
                        "endpoint": sub.endpoint,
                        "keys": {"p256dh": sub.p256dh, "auth": sub.auth},
                    },
                    data=payload,
                    vapid_private_key=VAPID_PRIVATE_KEY,
                    vapid_claims={"sub": VAPID_SUBJECT},
                )
            except WebPushException as exc:
                status = exc.response.status_code if exc.response is not None else None
                if status in (404, 410):
                    # Subscription expired or was revoked on the browser side.
                    db.delete(sub)
                    db.commit()
                else:
                    logger.exception("Push send failed for subscription %s", sub.id)
    finally:
        db.close()
