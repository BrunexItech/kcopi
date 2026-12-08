SUPPORTED_LANGUAGES = ("en", "sw", "fr", "de")

DESTINATION_FIELDS = ["tagline", "best_time", "blurb", "highlights"]
TOUR_FIELDS = ["title", "summary", "group_size", "style", "itinerary"]
BLOG_FIELDS = ["title", "excerpt", "body"]


def localize(obj, fields: list[str], lang: str | None) -> dict:
    """Builds a plain dict of `obj`'s columns with any present (non-empty)
    translation for `lang` overlaid on top of the English base columns. The
    raw `translations` blob (all languages at once) is stripped out — it's
    only needed by the admin editor, never by a public response.
    """
    data = {c.name: getattr(obj, c.name) for c in obj.__table__.columns}
    translations = data.pop("translations", None) or {}
    if lang and lang in SUPPORTED_LANGUAGES and lang != "en":
        override = translations.get(lang) or {}
        for field in fields:
            value = override.get(field)
            if value:
                data[field] = value
    return data
