import os
import shutil
import uuid
from collections import Counter
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Response, UploadFile, File, Form
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import (
    Destination,
    Tour,
    GalleryImage,
    Enquiry,
    AdminUser,
    BlogPost,
    MediaAsset,
    NewsletterSubscriber,
    SiteSettings,
    PushSubscription,
)
from .. import schemas
from ..auth import get_current_admin, hash_password, verify_password
from ..i18n import DESTINATION_FIELDS, TOUR_FIELDS, BLOG_FIELDS
from ..mailer import send_email
from ..poster import overlay_qr, make_standalone_qr
from ..push import VAPID_PUBLIC_KEY
from ..translate import auto_translate_in_background

SITE_URL = os.environ.get("SITE_URL", "https://kcopi.com")

router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(get_current_admin)])

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UPLOAD_DIR = os.path.join(BASE_DIR, "static", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_EXT = {".jpg", ".jpeg", ".png", ".webp"}


def _save_upload(file: UploadFile) -> str:
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in ALLOWED_EXT:
        raise HTTPException(status_code=400, detail="Unsupported image type")
    name = f"{uuid.uuid4().hex}{ext}"
    dest_path = os.path.join(UPLOAD_DIR, name)
    with open(dest_path, "wb") as out:
        shutil.copyfileobj(file.file, out)
    return f"/uploads/{name}"


# ---------- Destinations ----------
@router.get("/destinations", response_model=list[schemas.DestinationOut])
def admin_list_destinations(db: Session = Depends(get_db)):
    return db.query(Destination).order_by(Destination.id).all()


@router.post("/destinations", response_model=schemas.DestinationOut, status_code=201)
def admin_create_destination(payload: schemas.DestinationCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    if db.query(Destination).filter(Destination.slug == payload.slug).first():
        raise HTTPException(status_code=400, detail="Slug already exists")
    dest = Destination(**payload.model_dump())
    db.add(dest)
    db.commit()
    db.refresh(dest)
    background_tasks.add_task(auto_translate_in_background, Destination, dest.id, DESTINATION_FIELDS)
    return dest


@router.patch("/destinations/{dest_id}", response_model=schemas.DestinationOut)
def admin_update_destination(dest_id: int, payload: schemas.DestinationUpdate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    dest = db.query(Destination).get(dest_id)
    if not dest:
        raise HTTPException(status_code=404, detail="Destination not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(dest, k, v)
    db.commit()
    db.refresh(dest)
    background_tasks.add_task(auto_translate_in_background, Destination, dest.id, DESTINATION_FIELDS)
    return dest


@router.delete("/destinations/{dest_id}", status_code=204)
def admin_delete_destination(dest_id: int, db: Session = Depends(get_db)):
    dest = db.query(Destination).get(dest_id)
    if not dest:
        raise HTTPException(status_code=404, detail="Destination not found")
    db.delete(dest)
    db.commit()


# ---------- Tours ----------
@router.get("/tours", response_model=list[schemas.TourOut])
def admin_list_tours(db: Session = Depends(get_db)):
    return db.query(Tour).order_by(Tour.id).all()


@router.post("/tours", response_model=schemas.TourOut, status_code=201)
def admin_create_tour(payload: schemas.TourCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    if db.query(Tour).filter(Tour.slug == payload.slug).first():
        raise HTTPException(status_code=400, detail="Slug already exists")
    data = payload.model_dump()
    data["itinerary"] = [d for d in data["itinerary"]]
    tour = Tour(**data)
    db.add(tour)
    db.commit()
    db.refresh(tour)
    background_tasks.add_task(auto_translate_in_background, Tour, tour.id, TOUR_FIELDS)
    return tour


@router.patch("/tours/{tour_id}", response_model=schemas.TourOut)
def admin_update_tour(tour_id: int, payload: schemas.TourUpdate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    tour = db.query(Tour).get(tour_id)
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    data = payload.model_dump(exclude_unset=True)
    if "itinerary" in data and data["itinerary"] is not None:
        data["itinerary"] = [d for d in data["itinerary"]]
    for k, v in data.items():
        setattr(tour, k, v)
    db.commit()
    db.refresh(tour)
    background_tasks.add_task(auto_translate_in_background, Tour, tour.id, TOUR_FIELDS)
    return tour


@router.delete("/tours/{tour_id}", status_code=204)
def admin_delete_tour(tour_id: int, db: Session = Depends(get_db)):
    tour = db.query(Tour).get(tour_id)
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    db.delete(tour)
    db.commit()


# ---------- Gallery ----------
@router.get("/gallery", response_model=list[schemas.GalleryImageOut])
def admin_list_gallery(db: Session = Depends(get_db)):
    return db.query(GalleryImage).order_by(GalleryImage.id).all()


@router.post("/gallery/upload", response_model=schemas.GalleryImageOut, status_code=201)
def admin_upload_gallery_image(
    alt: str = Form(""),
    category: str = Form("wildlife"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    path = _save_upload(file)
    img = GalleryImage(image_path=path, alt=alt, category=category)
    db.add(img)
    db.commit()
    db.refresh(img)
    return img


@router.delete("/gallery/{image_id}", status_code=204)
def admin_delete_gallery_image(image_id: int, db: Session = Depends(get_db)):
    img = db.query(GalleryImage).get(image_id)
    if not img:
        raise HTTPException(status_code=404, detail="Image not found")
    if img.image_path.startswith("/uploads/"):
        fs_path = os.path.join(UPLOAD_DIR, os.path.basename(img.image_path))
        if os.path.exists(fs_path):
            os.remove(fs_path)
    db.delete(img)
    db.commit()


# ---------- Image upload for destinations/tours (reuse same upload dir) ----------
@router.post("/upload")
def admin_upload_image(file: UploadFile = File(...)):
    path = _save_upload(file)
    return {"path": path}


# ---------- Blog ----------
@router.get("/blog", response_model=list[schemas.BlogPostOut])
def admin_list_blog_posts(db: Session = Depends(get_db)):
    return db.query(BlogPost).order_by(BlogPost.created_at.desc()).all()


@router.post("/blog", response_model=schemas.BlogPostOut, status_code=201)
def admin_create_blog_post(payload: schemas.BlogPostCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    if db.query(BlogPost).filter(BlogPost.slug == payload.slug).first():
        raise HTTPException(status_code=400, detail="Slug already exists")
    post = BlogPost(**payload.model_dump())
    db.add(post)
    db.commit()
    db.refresh(post)
    background_tasks.add_task(auto_translate_in_background, BlogPost, post.id, BLOG_FIELDS)
    return post


@router.patch("/blog/{post_id}", response_model=schemas.BlogPostOut)
def admin_update_blog_post(post_id: int, payload: schemas.BlogPostUpdate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    post = db.query(BlogPost).get(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(post, k, v)
    db.commit()
    db.refresh(post)
    background_tasks.add_task(auto_translate_in_background, BlogPost, post.id, BLOG_FIELDS)
    return post


@router.delete("/blog/{post_id}", status_code=204)
def admin_delete_blog_post(post_id: int, db: Session = Depends(get_db)):
    post = db.query(BlogPost).get(post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    db.delete(post)
    db.commit()


# ---------- Media library (posters/banners/promotions) ----------
@router.get("/media", response_model=list[schemas.MediaAssetOut])
def admin_list_media(db: Session = Depends(get_db)):
    return db.query(MediaAsset).order_by(MediaAsset.created_at.desc()).all()


@router.post("/media/upload", response_model=schemas.MediaAssetOut, status_code=201)
def admin_upload_media(
    title: str = Form(""),
    category: str = Form("promotion"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    path = _save_upload(file)
    asset = MediaAsset(image_path=path, title=title, category=category)
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return asset


@router.patch("/media/{asset_id}", response_model=schemas.MediaAssetOut)
def admin_update_media(asset_id: int, active: int = Form(...), db: Session = Depends(get_db)):
    asset = db.query(MediaAsset).get(asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    asset.active = active
    db.commit()
    db.refresh(asset)
    return asset


@router.delete("/media/{asset_id}", status_code=204)
def admin_delete_media(asset_id: int, db: Session = Depends(get_db)):
    asset = db.query(MediaAsset).get(asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    if asset.image_path.startswith("/uploads/"):
        fs_path = os.path.join(UPLOAD_DIR, os.path.basename(asset.image_path))
        if os.path.exists(fs_path):
            os.remove(fs_path)
    db.delete(asset)
    db.commit()


# ---------- Newsletter subscribers ----------
@router.get("/newsletter", response_model=list[schemas.NewsletterSubscriberOut])
def admin_list_newsletter_subscribers(db: Session = Depends(get_db)):
    return db.query(NewsletterSubscriber).order_by(NewsletterSubscriber.created_at.desc()).all()


@router.delete("/newsletter/{subscriber_id}", status_code=204)
def admin_delete_newsletter_subscriber(subscriber_id: int, db: Session = Depends(get_db)):
    sub = db.query(NewsletterSubscriber).get(subscriber_id)
    if not sub:
        raise HTTPException(status_code=404, detail="Subscriber not found")
    db.delete(sub)
    db.commit()


@router.post("/newsletter/send")
def admin_send_newsletter(
    payload: schemas.NewsletterSendRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    subscribers = db.query(NewsletterSubscriber).all()
    if not subscribers:
        raise HTTPException(status_code=400, detail="There are no subscribers to send to")
    for sub in subscribers:
        background_tasks.add_task(
            send_email,
            sub.email,
            payload.subject,
            f"{payload.message}\n\n---\nYou're receiving this because you subscribed to the Kcopi Global newsletter.",
        )
    return {"status": "queued", "recipients": len(subscribers)}


# ---------- Enquiries ----------
@router.get("/enquiries", response_model=list[schemas.EnquiryOut])
def admin_list_enquiries(db: Session = Depends(get_db)):
    return db.query(Enquiry).order_by(Enquiry.created_at.desc()).all()


@router.patch("/enquiries/{enquiry_id}", response_model=schemas.EnquiryOut)
def admin_update_enquiry(enquiry_id: int, payload: schemas.EnquiryUpdate, db: Session = Depends(get_db)):
    enquiry = db.query(Enquiry).get(enquiry_id)
    if not enquiry:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    enquiry.status = payload.status
    db.commit()
    db.refresh(enquiry)
    return enquiry


@router.delete("/enquiries/{enquiry_id}", status_code=204)
def admin_delete_enquiry(enquiry_id: int, db: Session = Depends(get_db)):
    enquiry = db.query(Enquiry).get(enquiry_id)
    if not enquiry:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    db.delete(enquiry)
    db.commit()


# ---------- Site settings ----------
@router.get("/settings", response_model=schemas.SiteSettingsOut)
def admin_get_settings(db: Session = Depends(get_db)):
    settings = db.query(SiteSettings).get(1)
    if not settings:
        settings = SiteSettings(id=1)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings


@router.put("/settings", response_model=schemas.SiteSettingsOut)
def admin_update_settings(payload: schemas.SiteSettingsUpdate, db: Session = Depends(get_db)):
    settings = db.query(SiteSettings).get(1)
    if not settings:
        settings = SiteSettings(id=1)
        db.add(settings)
    settings.phone_display = payload.phone_display
    settings.phone_tel = payload.phone_tel
    settings.whatsapp_number = payload.whatsapp_number
    settings.instagram_url = payload.instagram_url
    settings.tiktok_url = payload.tiktok_url
    settings.facebook_url = payload.facebook_url
    settings.google_review_url = payload.google_review_url
    db.commit()
    db.refresh(settings)
    return settings


# ---------- Account ----------
@router.put("/account/password", status_code=204)
def admin_change_password(
    payload: schemas.ChangePasswordRequest,
    admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    if not verify_password(payload.current_password, admin.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    if len(payload.new_password) < 8:
        raise HTTPException(status_code=400, detail="New password must be at least 8 characters")
    admin.hashed_password = hash_password(payload.new_password)
    db.commit()


# ---------- Push notifications ----------
@router.get("/push/vapid-public-key")
def admin_get_vapid_public_key():
    return {"public_key": VAPID_PUBLIC_KEY}


@router.post("/push/subscribe", status_code=204)
def admin_push_subscribe(payload: schemas.PushSubscriptionCreate, db: Session = Depends(get_db)):
    existing = db.query(PushSubscription).filter(PushSubscription.endpoint == payload.endpoint).first()
    if existing:
        existing.p256dh = payload.keys.p256dh
        existing.auth = payload.keys.auth
    else:
        db.add(
            PushSubscription(
                endpoint=payload.endpoint,
                p256dh=payload.keys.p256dh,
                auth=payload.keys.auth,
            )
        )
    db.commit()


@router.delete("/push/subscribe", status_code=204)
def admin_push_unsubscribe(payload: schemas.PushUnsubscribeRequest, db: Session = Depends(get_db)):
    db.query(PushSubscription).filter(PushSubscription.endpoint == payload.endpoint).delete()
    db.commit()


# ---------- Dashboard ----------
DASHBOARD_WINDOW_DAYS = 14


def _daily_counts(dates: list[datetime], window_days: int) -> list[schemas.DayCount]:
    today = datetime.now(timezone.utc).date()
    buckets = {today - timedelta(days=i): 0 for i in range(window_days - 1, -1, -1)}
    for d in dates:
        day = d.date()
        if day in buckets:
            buckets[day] += 1
    return [schemas.DayCount(date=day.isoformat(), count=count) for day, count in buckets.items()]


@router.get("/dashboard/stats", response_model=schemas.DashboardStats)
def admin_dashboard_stats(db: Session = Depends(get_db)):
    enquiries = db.query(Enquiry).all()
    subscribers = db.query(NewsletterSubscriber).all()

    destination_counts = Counter((e.destination or "Not specified").strip() or "Not specified" for e in enquiries)
    status_counts = Counter(e.status or "new" for e in enquiries)

    totals = {
        "destinations": db.query(Destination).count(),
        "tours": db.query(Tour).count(),
        "gallery": db.query(GalleryImage).count(),
        "enquiries": len(enquiries),
        "subscribers": len(subscribers),
    }

    top_destinations = [schemas.NamedCount(name=name, count=count) for name, count in destination_counts.most_common(6)]

    return schemas.DashboardStats(
        totals=totals,
        enquiries_by_day=_daily_counts([e.created_at for e in enquiries], DASHBOARD_WINDOW_DAYS),
        subscribers_by_day=_daily_counts([s.created_at for s in subscribers], DASHBOARD_WINDOW_DAYS),
        enquiries_by_destination=top_destinations,
        enquiries_by_status=[schemas.NamedCount(name=name, count=count) for name, count in status_counts.items()],
    )


# ---------- QR poster ----------
DEFAULT_POSTER_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "static", "img", "poster-template.png")


def _poster_target_url(db: Session) -> str:
    settings = db.query(SiteSettings).get(1)
    # Once a Google Business Profile review link is set, the QR goes straight
    # there; until then it falls back to the on-site /connect page.
    return (settings.google_review_url if settings and settings.google_review_url else None) or f"{SITE_URL}/connect"


@router.get("/poster")
def admin_generate_poster(db: Session = Depends(get_db)):
    target_url = _poster_target_url(db)
    with open(DEFAULT_POSTER_PATH, "rb") as f:
        image_bytes = f.read()
    png = overlay_qr(image_bytes, target_url)
    return Response(
        content=png,
        media_type="image/png",
        headers={"Content-Disposition": 'attachment; filename="kcopi-global-poster.png"'},
    )


@router.get("/poster/qr-code")
def admin_generate_qr_code(db: Session = Depends(get_db)):
    target_url = _poster_target_url(db)
    png = make_standalone_qr(target_url)
    return Response(
        content=png,
        media_type="image/png",
        headers={"Content-Disposition": 'attachment; filename="kcopi-global-qr-code.png"'},
    )


@router.post("/poster/template")
def admin_replace_poster_template(file: UploadFile = File(...)):
    """Lets an admin swap in a new poster design later without a code change."""
    with open(DEFAULT_POSTER_PATH, "wb") as f:
        f.write(file.file.read())
    return {"status": "ok"}
