from typing import Optional
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Destination, Tour, GalleryImage, Enquiry, BlogPost, MediaAsset, NewsletterSubscriber, SiteSettings
from .. import schemas
from ..i18n import localize, DESTINATION_FIELDS, TOUR_FIELDS, BLOG_FIELDS
from ..limiter import limiter
from ..mailer import send_email
from ..push import send_push_to_admins

ADMIN_EMAIL = "kcopiglobal@gmail.com"

router = APIRouter(prefix="/api", tags=["public"])


@router.get("/destinations", response_model=list[schemas.DestinationOut])
def list_destinations(lang: Optional[str] = None, db: Session = Depends(get_db)):
    items = db.query(Destination).order_by(Destination.id).all()
    return [localize(d, DESTINATION_FIELDS, lang) for d in items]


@router.get("/destinations/{slug}", response_model=schemas.DestinationOut)
def get_destination(slug: str, lang: Optional[str] = None, db: Session = Depends(get_db)):
    dest = db.query(Destination).filter(Destination.slug == slug).first()
    if not dest:
        raise HTTPException(status_code=404, detail="Destination not found")
    return localize(dest, DESTINATION_FIELDS, lang)


@router.get("/tours", response_model=list[schemas.TourOut])
def list_tours(category: Optional[str] = None, lang: Optional[str] = None, db: Session = Depends(get_db)):
    q = db.query(Tour)
    if category and category != "all":
        q = q.filter(Tour.category == category)
    items = q.order_by(Tour.id).all()
    return [localize(t, TOUR_FIELDS, lang) for t in items]


@router.get("/tours/{slug}", response_model=schemas.TourOut)
def get_tour(slug: str, lang: Optional[str] = None, db: Session = Depends(get_db)):
    tour = db.query(Tour).filter(Tour.slug == slug).first()
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")
    return localize(tour, TOUR_FIELDS, lang)


@router.get("/gallery", response_model=list[schemas.GalleryImageOut])
def list_gallery(db: Session = Depends(get_db)):
    return db.query(GalleryImage).order_by(GalleryImage.id).all()


@router.get("/blog", response_model=list[schemas.BlogPostOut])
def list_blog_posts(lang: Optional[str] = None, db: Session = Depends(get_db)):
    items = db.query(BlogPost).filter(BlogPost.published == 1).order_by(BlogPost.created_at.desc()).all()
    return [localize(p, BLOG_FIELDS, lang) for p in items]


@router.get("/blog/{slug}", response_model=schemas.BlogPostOut)
def get_blog_post(slug: str, lang: Optional[str] = None, db: Session = Depends(get_db)):
    post = db.query(BlogPost).filter(BlogPost.slug == slug, BlogPost.published == 1).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return localize(post, BLOG_FIELDS, lang)


@router.get("/promotions", response_model=list[schemas.MediaAssetOut])
def list_promotions(db: Session = Depends(get_db)):
    return db.query(MediaAsset).filter(MediaAsset.active == 1).order_by(MediaAsset.created_at.desc()).all()




@router.get("/settings", response_model=schemas.SiteSettingsOut)
def get_settings(db: Session = Depends(get_db)):
    settings = db.query(SiteSettings).get(1)
    if not settings:
        settings = SiteSettings(id=1)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings


@router.post("/newsletter", status_code=201)
@limiter.limit("5/minute")
def subscribe_newsletter(
    request: Request,
    payload: schemas.NewsletterSubscribeRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    existing = db.query(NewsletterSubscriber).filter(NewsletterSubscriber.email == payload.email).first()
    if existing:
        return {"status": "already_subscribed"}
    sub = NewsletterSubscriber(email=payload.email)
    db.add(sub)
    db.commit()
    # Backgrounded: a slow Gmail SMTP round-trip must never hold up the HTTP
    # response the visitor is waiting on. The subscriber is already saved.
    background_tasks.add_task(
        send_email,
        payload.email,
        "Welcome to Kcopi Global",
        "Thanks for subscribing! You'll hear from us about once a month with safari tips and seasonal offers.\n\n"
        "- The Kcopi Global Team",
    )
    return {"status": "subscribed"}


@router.post("/enquiries", response_model=schemas.EnquiryOut, status_code=201)
@limiter.limit("5/minute")
def create_enquiry(
    request: Request,
    payload: schemas.EnquiryCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    data = payload.model_dump()
    data["email"] = data.get("email") or ""
    enquiry = Enquiry(**data)
    db.add(enquiry)
    db.commit()
    db.refresh(enquiry)

    is_budget = enquiry.source == "qr_budget"

    if is_budget:
        background_tasks.add_task(
            send_email,
            ADMIN_EMAIL,
            f"New budget submission from {enquiry.name}",
            "A guest shared their budget after scanning the QR poster:\n\n"
            f"Name: {enquiry.name}\n"
            f"Email: {enquiry.email or '-'}\n"
            f"Phone: {enquiry.phone or '-'}\n"
            f"Budget: {enquiry.budget or '-'}\n"
            f"Notes: {enquiry.message or '-'}\n",
        )
    else:
        background_tasks.add_task(
            send_email,
            ADMIN_EMAIL,
            f"New enquiry from {enquiry.name}",
            "A new enquiry was submitted on the website:\n\n"
            f"Name: {enquiry.name}\n"
            f"Email: {enquiry.email or '-'}\n"
            f"Phone: {enquiry.phone or '-'}\n"
            f"Destination: {enquiry.destination or '-'}\n"
            f"Dates: {enquiry.dates or '-'}\n"
            f"Guests: {enquiry.guests or '-'}\n"
            f"Budget: {enquiry.budget or '-'}\n"
            f"Message: {enquiry.message or '-'}\n",
        )

    background_tasks.add_task(
        send_push_to_admins,
        f"New budget submission from {enquiry.name}" if is_budget else f"New enquiry from {enquiry.name}",
        f"Budget: {enquiry.budget or '-'}"
        if is_budget
        else f"{enquiry.destination or 'General enquiry'} · {enquiry.guests or '?'} guest(s)"
        + (f" · Budget: {enquiry.budget}" if enquiry.budget else ""),
    )

    if is_budget and enquiry.email:
        background_tasks.add_task(
            send_email,
            enquiry.email,
            "We've received your budget - Kcopi Global",
            f"Hi {enquiry.name},\n\n"
            "Thanks for sharing your budget with Kcopi Global! One of our safari specialists will put "
            "together options that fit and get back to you shortly.\n\n"
            f"Budget: {enquiry.budget or '-'}\n"
            + (f"Notes: {enquiry.message}\n" if enquiry.message else "")
            + "\nIf you need to reach us sooner, just reply to this email.\n\n"
            "Asante sana,\n"
            "The Kcopi Global Team",
        )
    elif not is_budget and enquiry.email:
        background_tasks.add_task(
            send_email,
            enquiry.email,
            "We've received your enquiry - Kcopi Global",
            f"Hi {enquiry.name},\n\n"
            "Thanks for reaching out to Kcopi Global! We've received your enquiry and one of our "
            "safari specialists will get back to you shortly.\n\n"
            "Here's a summary of what you sent us:\n\n"
            f"Destination: {enquiry.destination or '-'}\n"
            f"Dates: {enquiry.dates or '-'}\n"
            f"Guests: {enquiry.guests or '-'}\n"
            f"Message: {enquiry.message or '-'}\n\n"
            "If you need to reach us sooner, just reply to this email.\n\n"
            "Asante sana,\n"
            "The Kcopi Global Team",
        )
    return enquiry
