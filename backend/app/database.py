import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(BASE_DIR, "kcopiglobal.db")
DATABASE_URL = os.environ.get("DATABASE_URL", f"sqlite:///{DB_PATH}")

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
engine = create_engine(DATABASE_URL, connect_args=connect_args)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def run_light_migrations():
    """This project has no Alembic — Base.metadata.create_all() only creates
    tables that don't exist yet, so a new column added to an existing model
    never reaches an already-deployed database on its own. This adds any
    missing columns by hand; safe to call on every startup (no-op once the
    column exists).
    """
    from sqlalchemy import inspect, text

    inspector = inspect(engine)
    wanted_columns = {
        "destinations": [("translations", "JSON DEFAULT '{}'")],
        "tours": [("translations", "JSON DEFAULT '{}'")],
        "blog_posts": [("translations", "JSON DEFAULT '{}'")],
        "site_settings": [("google_review_url", "VARCHAR DEFAULT ''")],
        "enquiries": [("budget", "VARCHAR DEFAULT ''"), ("source", "VARCHAR DEFAULT 'contact_page'")],
    }
    with engine.begin() as conn:
        for table, columns in wanted_columns.items():
            if table not in inspector.get_table_names():
                continue
            existing = {col["name"] for col in inspector.get_columns(table)}
            for name, ddl_type in columns:
                if name not in existing:
                    conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {name} {ddl_type}"))
