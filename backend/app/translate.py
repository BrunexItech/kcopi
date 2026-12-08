import html
import logging
import threading
import time

from deep_translator import MyMemoryTranslator
from deep_translator.exceptions import TooManyRequests

from .database import SessionLocal

logger = logging.getLogger(__name__)

# MyMemory's free tier (no API key, ~5000 words/day per IP) is more than
# enough here: this only runs when an admin saves content, not per page view.
SOURCE_LANG = "en-GB"
TARGET_LANGS = {"sw": "sw-KE", "fr": "fr-FR", "de": "de-DE"}

# MyMemory caps free usage at 5 requests/second. A single global throttle
# (shared by every call, even across the three languages) keeps every path —
# one admin save, the startup backfill looping over many rows — under that,
# since they all funnel through this one function.
_MIN_INTERVAL = 0.35
_throttle_lock = threading.Lock()
_last_call_at = 0.0


def _throttle() -> None:
    global _last_call_at
    with _throttle_lock:
        wait = _last_call_at + _MIN_INTERVAL - time.monotonic()
        if wait > 0:
            time.sleep(wait)
        _last_call_at = time.monotonic()


def _translate_text(text: str, target: str) -> str | None:
    text = text.strip()
    if not text:
        return None
    backoff = 1.0
    for attempt in range(4):
        _throttle()
        try:
            result = MyMemoryTranslator(source=SOURCE_LANG, target=target).translate(text)
            return html.unescape(result) if result else None
        except TooManyRequests:
            if attempt == 3:
                logger.warning("Auto-translation to %s gave up after repeated rate-limit errors", target)
                return None
            time.sleep(backoff)
            backoff *= 3
        except Exception:
            logger.warning("Auto-translation to %s failed", target, exc_info=True)
            return None


# Dict keys that hold data, not prose — a file path, URL, etc. — and must
# never be sent to the translator even though they're strings. An itinerary
# day's "image" is the current example.
NON_TEXT_KEYS = {"image"}


def _translate_value(value, target: str):
    """Translates a string, a list of strings, or a list of dicts of strings
    (e.g. a tour's itinerary). Returns None if nothing could be translated.
    """
    if isinstance(value, str):
        return _translate_text(value, target)

    if isinstance(value, list):
        translated_list = []
        changed = False
        for item in value:
            if isinstance(item, str):
                translated = _translate_text(item, target)
                translated_list.append(translated if translated else item)
                changed = changed or bool(translated)
            elif isinstance(item, dict):
                new_item = dict(item)
                for key, val in item.items():
                    if key in NON_TEXT_KEYS:
                        continue
                    if isinstance(val, str) and val.strip():
                        translated = _translate_text(val, target)
                        if translated:
                            new_item[key] = translated
                            changed = True
                translated_list.append(new_item)
            else:
                translated_list.append(item)
        return translated_list if changed else None

    return None


def _apply_auto_translations(obj, fields: list[str]) -> bool:
    """Re-translates every given field of `obj` from its English columns
    into `obj.translations`, overwriting any previous auto-translation so
    edits to the English text stay in sync. There's no admin UI yet for
    hand-editing a translation, so there's nothing manual to preserve.
    Returns True if anything changed.
    """
    source = {f: getattr(obj, f) for f in fields}
    translations = {lang: dict(overrides) for lang, overrides in (obj.translations or {}).items()}
    updated = False

    for lang, code in TARGET_LANGS.items():
        overrides = translations.get(lang, {})
        for field in fields:
            translated = _translate_value(source[field], code)
            if translated is not None:
                overrides[field] = translated
                updated = True
        if overrides:
            translations[lang] = overrides

    if updated:
        obj.translations = translations
    return updated


def backfill_translations_async() -> None:
    """Catches up any content that was created before auto-translation
    existed (its `translations` column is still empty). Runs once at app
    startup in a background thread so it never delays the app from coming
    up or responding to requests; already-translated rows are skipped, so
    this is cheap on every startup after the first.
    """

    def _run():
        from .i18n import DESTINATION_FIELDS, TOUR_FIELDS, BLOG_FIELDS
        from .models import Destination, Tour, BlogPost

        db = SessionLocal()
        try:
            for model_cls, fields in (
                (Destination, DESTINATION_FIELDS),
                (Tour, TOUR_FIELDS),
                (BlogPost, BLOG_FIELDS),
            ):
                for obj in db.query(model_cls).all():
                    if not obj.translations and _apply_auto_translations(obj, fields):
                        db.commit()
        except Exception:
            logger.warning("Translation backfill failed", exc_info=True)
        finally:
            db.close()

    threading.Thread(target=_run, daemon=True).start()


def auto_translate_in_background(model_cls, obj_id: int, fields: list[str]) -> None:
    """Runs in a FastAPI BackgroundTask, after the admin's save has already
    returned — translation calls are slow enough (one request per field per
    language) that doing them inline would make every save feel sluggish.
    Opens its own DB session since the request's session is gone by then.
    """
    db = SessionLocal()
    try:
        obj = db.query(model_cls).get(obj_id)
        if obj and _apply_auto_translations(obj, fields):
            db.commit()
    finally:
        db.close()
