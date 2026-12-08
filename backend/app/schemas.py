import re
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, ConfigDict, model_validator

PHONE_RE = re.compile(r"^[0-9+\-\s()]{7,20}$")


# ---------- Destination ----------
class DestinationBase(BaseModel):
    slug: str
    name: str
    country: str
    tagline: str = ""
    best_time: str = ""
    blurb: str = ""
    highlights: list[str] = []
    hero_image: str = ""
    split_image: str = ""
    cta_image: str = ""
    tour_count: int = 0
    translations: dict[str, dict] = {}


class DestinationCreate(DestinationBase):
    pass


class DestinationUpdate(BaseModel):
    slug: Optional[str] = None
    name: Optional[str] = None
    country: Optional[str] = None
    tagline: Optional[str] = None
    best_time: Optional[str] = None
    blurb: Optional[str] = None
    highlights: Optional[list[str]] = None
    hero_image: Optional[str] = None
    split_image: Optional[str] = None
    cta_image: Optional[str] = None
    tour_count: Optional[int] = None
    translations: Optional[dict[str, dict]] = None


class DestinationOut(DestinationBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    updated_at: datetime


# ---------- Tour ----------
class ItineraryDay(BaseModel):
    label: str
    title: str
    desc: str
    image: str = ""


class TourBase(BaseModel):
    slug: str
    title: str
    category: str = "wildlife"
    destination_name: str = ""
    hero_image: str = ""
    days: int = 1
    nights: int = 0
    price_usd: float = 0
    group_size: str = ""
    style: str = ""
    summary: str = ""
    itinerary: list[ItineraryDay] = []
    translations: dict[str, dict] = {}


class TourCreate(TourBase):
    pass


class TourUpdate(BaseModel):
    slug: Optional[str] = None
    title: Optional[str] = None
    category: Optional[str] = None
    destination_name: Optional[str] = None
    hero_image: Optional[str] = None
    days: Optional[int] = None
    nights: Optional[int] = None
    price_usd: Optional[float] = None
    group_size: Optional[str] = None
    style: Optional[str] = None
    summary: Optional[str] = None
    itinerary: Optional[list[ItineraryDay]] = None
    translations: Optional[dict[str, dict]] = None


class TourOut(TourBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    updated_at: datetime


# ---------- Gallery ----------
class GalleryImageBase(BaseModel):
    image_path: str
    alt: str = ""
    category: str = "wildlife"


class GalleryImageCreate(GalleryImageBase):
    pass


class GalleryImageOut(GalleryImageBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime


# ---------- Enquiry ----------
class EnquiryCreate(BaseModel):
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = ""
    destination: Optional[str] = ""
    dates: Optional[str] = ""
    guests: Optional[int] = None
    message: Optional[str] = ""
    budget: Optional[str] = ""
    source: Optional[str] = "contact_page"

    @model_validator(mode="after")
    def require_valid_contact(self):
        phone = (self.phone or "").strip()
        if phone:
            digit_count = sum(1 for c in phone if c.isdigit())
            if not PHONE_RE.match(phone) or digit_count < 7:
                raise ValueError("Enter a valid phone number.")
            self.phone = phone
        if not self.email and not phone:
            raise ValueError("Provide a valid email address or phone number.")
        return self


class EnquiryUpdate(BaseModel):
    status: str


class EnquiryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: Optional[str] = ""
    phone: Optional[str] = ""
    destination: Optional[str] = ""
    dates: Optional[str] = ""
    guests: Optional[int] = None
    message: Optional[str] = ""
    budget: Optional[str] = ""
    source: Optional[str] = "contact_page"
    status: str
    created_at: datetime


# ---------- Blog ----------
class BlogPostBase(BaseModel):
    slug: str
    title: str
    excerpt: str = ""
    body: str = ""
    cover_image: str = ""
    category: str = "guide"
    published: int = 1
    translations: dict[str, dict] = {}


class BlogPostCreate(BlogPostBase):
    pass


class BlogPostUpdate(BaseModel):
    slug: Optional[str] = None
    title: Optional[str] = None
    excerpt: Optional[str] = None
    body: Optional[str] = None
    cover_image: Optional[str] = None
    category: Optional[str] = None
    published: Optional[int] = None
    translations: Optional[dict[str, dict]] = None


class BlogPostOut(BlogPostBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime


# ---------- Newsletter ----------
class NewsletterSubscribeRequest(BaseModel):
    email: EmailStr


class NewsletterSubscriberOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: str
    created_at: datetime


class NewsletterSendRequest(BaseModel):
    subject: str
    message: str


# ---------- Dashboard ----------
class DayCount(BaseModel):
    date: str
    count: int


class NamedCount(BaseModel):
    name: str
    count: int


class DashboardStats(BaseModel):
    totals: dict[str, int]
    enquiries_by_day: list[DayCount]
    subscribers_by_day: list[DayCount]
    enquiries_by_destination: list[NamedCount]
    enquiries_by_status: list[NamedCount]


# ---------- Media library ----------
class MediaAssetBase(BaseModel):
    title: str = ""
    image_path: str
    category: str = "promotion"
    active: int = 1


class MediaAssetCreate(MediaAssetBase):
    pass


class MediaAssetOut(MediaAssetBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime


# ---------- Site settings ----------
class SiteSettingsOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    phone_display: str
    phone_tel: str
    whatsapp_number: str
    instagram_url: str
    tiktok_url: str
    facebook_url: str
    google_review_url: str = ""


class SiteSettingsUpdate(BaseModel):
    phone_display: str
    phone_tel: str
    whatsapp_number: str
    instagram_url: str = ""
    tiktok_url: str = ""
    facebook_url: str = ""
    google_review_url: str = ""


# ---------- Auth ----------
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


# ---------- Push notifications ----------
class PushSubscriptionKeys(BaseModel):
    p256dh: str
    auth: str


class PushSubscriptionCreate(BaseModel):
    endpoint: str
    keys: PushSubscriptionKeys


class PushUnsubscribeRequest(BaseModel):
    endpoint: str
