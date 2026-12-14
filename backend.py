import hashlib
import hmac
import json
import math
import urllib.request
import os
import re
import secrets
import sqlite_compat as sqlite3
import time
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, EmailStr, Field

BASE_DIR = Path(__file__).resolve().parent
try:
    from dotenv import load_dotenv

    load_dotenv(BASE_DIR / ".env")
except ImportError:  # python-dotenv is optional
    pass
DB = Path(os.environ.get("RECLAIM_DB", BASE_DIR / "reclaim.db"))
SESSION_COOKIE = "reclaim_session"
SESSION_DAYS = 7
ALLOWED_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"]
ALLOWED_ORIGINS += [
    origin.strip().rstrip("/")
    for origin in os.environ.get("FRONTEND_ORIGINS", "").split(",")
    if origin.strip()
]
COOKIE_SECURE = os.environ.get("RECLAIM_COOKIE_SECURE", "false").lower() == "true"
COOKIE_SAMESITE = os.environ.get("RECLAIM_COOKIE_SAMESITE", "strict").lower()


def origin_is_allowed(request: Request) -> bool:
    """Allow configured origins plus same-origin requests (frontend and API on one host)."""
    origin = request.headers.get("origin")
    if not origin:
        return True
    origin = origin.rstrip("/")
    if origin in ALLOWED_ORIGINS:
        return True
    host = request.headers.get("host", "").rstrip("/")
    return bool(host) and origin.split("://", 1)[-1] == host
app = FastAPI(title="RECLAIM Platform API", version="3.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type"],
)
AUTH_ATTEMPTS = {}


@app.middleware("http")
async def protect_browser_mutations(request: Request, call_next):
    origin = request.headers.get("origin")
    if request.method in {"POST", "PUT", "PATCH", "DELETE"} and origin and not origin_is_allowed(request):
        return Response("Request origin is not allowed.", status_code=403)
    if request.url.path in {"/api/v1/auth/login", "/api/v1/auth/register"} and request.method == "POST":
        now = time.monotonic()
        client = request.client.host if request.client else "unknown"
        attempts = [stamp for stamp in AUTH_ATTEMPTS.get(client, []) if now - stamp < 900]
        if len(attempts) >= 10:
            return Response("Too many sign-in attempts. Please wait and try again.", status_code=429)
        attempts.append(now)
        AUTH_ATTEMPTS[client] = attempts
    response = await call_next(request)
    if request.url.path == "/api/v1/auth/login" and response.status_code == 200:
        client = request.client.host if request.client else "unknown"
        AUTH_ATTEMPTS.pop(client, None)
    return response


@contextmanager
def connect():
    db = sqlite3.connect(DB, timeout=10)
    db.row_factory = sqlite3.Row
    db.execute("PRAGMA foreign_keys=ON")
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def utcnow():
    return datetime.now(timezone.utc).isoformat()


def _init_db_once():
    DB.parent.mkdir(parents=True, exist_ok=True)
    with connect() as db:
        if sqlite3.database_url():
            # Serialize schema init across concurrent serverless cold starts;
            # without this, parallel lambdas deadlock on the seed UPDATEs.
            # lock_timeout bounds the wait: if another instance is already
            # initializing, fail fast and let init_db() skip (schema exists).
            db.execute("SET LOCAL lock_timeout = '5s'")
            db.execute("SELECT pg_advisory_xact_lock(727272727272)")
        db.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY,
            email TEXT NOT NULL UNIQUE COLLATE NOCASE,
            display_name TEXT NOT NULL,
            phone_number TEXT,
            password_hash TEXT NOT NULL,
            password_salt TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'user',
            status TEXT NOT NULL DEFAULT 'active',
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS phone_otps (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            phone TEXT NOT NULL,
            otp TEXT NOT NULL,
            created_at TEXT NOT NULL,
            used INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS sessions (
            token_hash TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            expires_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS recovery_profiles (
            user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
            categories TEXT NOT NULL DEFAULT '',
            recovery_goal TEXT NOT NULL DEFAULT '',
            triggers TEXT NOT NULL DEFAULT '',
            recovery_start TEXT NOT NULL DEFAULT '',
            daily_cost REAL NOT NULL DEFAULT 0.0,
            daily_hours REAL NOT NULL DEFAULT 0.0,
            currency TEXT NOT NULL DEFAULT '$',
            why_reclaim TEXT NOT NULL DEFAULT '',
            emergency_note TEXT NOT NULL DEFAULT '',
            updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS checkins (
            id INTEGER PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            mood TEXT NOT NULL,
            craving INTEGER NOT NULL DEFAULT 0,
            stress INTEGER NOT NULL DEFAULT 0,
            sleep INTEGER NOT NULL DEFAULT 0,
            triggers TEXT NOT NULL DEFAULT '',
            note TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS journals (
            id INTEGER PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            title TEXT NOT NULL,
            body TEXT NOT NULL,
            tags TEXT NOT NULL DEFAULT '',
            mood TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS goals (
            id INTEGER PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            title TEXT NOT NULL,
            category TEXT NOT NULL DEFAULT 'Personal growth',
            completed INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL,
            completed_at TEXT
        );
        CREATE TABLE IF NOT EXISTS contacts (
            id INTEGER PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            name TEXT NOT NULL,
            relation TEXT NOT NULL DEFAULT '',
            phone TEXT NOT NULL DEFAULT '',
            consent INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS posts (
            id INTEGER PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            body TEXT NOT NULL,
            category TEXT NOT NULL DEFAULT 'General',
            anonymous_name TEXT NOT NULL DEFAULT 'Anonymous',
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS post_likes (
            id INTEGER PRIMARY KEY,
            post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            created_at TEXT NOT NULL,
            UNIQUE(post_id, user_id)
        );
        CREATE TABLE IF NOT EXISTS post_comments (
            id INTEGER PRIMARY KEY,
            post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            anonymous_name TEXT NOT NULL DEFAULT 'Anonymous',
            body TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY,
            post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
            reporter_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            reason TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            created_at TEXT NOT NULL,
            UNIQUE(post_id, reporter_id)
        );
        CREATE TABLE IF NOT EXISTS setbacks (
            id INTEGER PRIMARY KEY,
            user_id REFERENCES users(id) ON DELETE CASCADE,
            occurred_at TEXT NOT NULL,
            trigger TEXT NOT NULL,
            feeling TEXT NOT NULL,
            learning TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS ai_messages (
            id INTEGER PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            mode TEXT NOT NULL DEFAULT 'daily',
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS learning_progress (
            id INTEGER PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            lesson_id TEXT NOT NULL,
            completed_at TEXT NOT NULL,
            UNIQUE(user_id, lesson_id)
        );
        CREATE TABLE IF NOT EXISTS habits (
            id INTEGER PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            title TEXT NOT NULL,
            category TEXT NOT NULL DEFAULT 'Routines',
            streak INTEGER NOT NULL DEFAULT 0,
            last_completed TEXT,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS notification_preferences (
            user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
            daily_checkin_time TEXT NOT NULL DEFAULT '09:00',
            reminder_frequency TEXT NOT NULL DEFAULT 'Daily',
            quiet_hours_start TEXT NOT NULL DEFAULT '22:00',
            quiet_hours_end TEXT NOT NULL DEFAULT '08:00',
            privacy_mode INTEGER NOT NULL DEFAULT 1,
            web_push_enabled INTEGER NOT NULL DEFAULT 0,
            email_enabled INTEGER NOT NULL DEFAULT 1,
            updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS contact_inquiries (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            subject TEXT NOT NULL,
            message TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'new',
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS providers (
            id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            location TEXT NOT NULL,
            phone TEXT NOT NULL,
            website TEXT NOT NULL DEFAULT '',
            hours TEXT NOT NULL DEFAULT '24/7',
            verified INTEGER NOT NULL DEFAULT 1,
            notes TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS admin_audit_logs (
            id INTEGER PRIMARY KEY,
            admin_id INTEGER,
            admin_email TEXT NOT NULL,
            action TEXT NOT NULL,
            target TEXT NOT NULL,
            details TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS system_settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS cravings (
            id INTEGER PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            addiction_category TEXT NOT NULL DEFAULT '',
            intensity INTEGER NOT NULL DEFAULT 5,
            duration_mins INTEGER NOT NULL DEFAULT 0,
            trigger TEXT NOT NULL DEFAULT '',
            location_context TEXT NOT NULL DEFAULT '',
            emotion TEXT NOT NULL DEFAULT '',
            coping_strategy TEXT NOT NULL DEFAULT '',
            outcome TEXT NOT NULL DEFAULT '',
            notes TEXT NOT NULL DEFAULT '',
            occurred_at TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS recovery_plans (
            id INTEGER PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            title TEXT NOT NULL,
            goal TEXT NOT NULL DEFAULT '',
            focus_area TEXT NOT NULL DEFAULT '',
            status TEXT NOT NULL DEFAULT 'active',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS recovery_plan_steps (
            id INTEGER PRIMARY KEY,
            plan_id INTEGER NOT NULL REFERENCES recovery_plans(id) ON DELETE CASCADE,
            action TEXT NOT NULL,
            frequency TEXT NOT NULL DEFAULT 'Daily',
            week_number INTEGER NOT NULL DEFAULT 1,
            completed INTEGER NOT NULL DEFAULT 0,
            completed_at TEXT,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS self_assessments (
            id INTEGER PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            q1_trigger_situations TEXT NOT NULL DEFAULT '',
            q2_emotional_states TEXT NOT NULL DEFAULT '',
            q3_physical_sensations TEXT NOT NULL DEFAULT '',
            q4_thoughts TEXT NOT NULL DEFAULT '',
            q5_support_people TEXT NOT NULL DEFAULT '',
            q6_motivations TEXT NOT NULL DEFAULT '',
            summary TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS family_plans (
            id INTEGER PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            focus_area TEXT NOT NULL DEFAULT '',
            communication_plan TEXT NOT NULL DEFAULT '',
            boundaries TEXT NOT NULL DEFAULT '',
            support_actions TEXT NOT NULL DEFAULT '',
            crisis_plan TEXT NOT NULL DEFAULT '',
            notes TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS warning_signs (
            id INTEGER PRIMARY KEY,
            user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
            sign_text TEXT NOT NULL,
            category TEXT NOT NULL DEFAULT 'Behavioral',
            action_plan TEXT NOT NULL DEFAULT '',
            active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS appointments (
            id INTEGER PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            provider_id INTEGER,
            provider_name TEXT NOT NULL,
            provider_category TEXT NOT NULL DEFAULT 'Professional Counselor',
            scheduled_date TEXT NOT NULL,
            scheduled_time TEXT NOT NULL,
            platform TEXT NOT NULL DEFAULT 'reclaim_video',
            meeting_url TEXT NOT NULL,
            room_code TEXT NOT NULL,
            topic TEXT NOT NULL DEFAULT '',
            notes TEXT NOT NULL DEFAULT '',
            status TEXT NOT NULL DEFAULT 'confirmed',
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS notification_logs (
            id INTEGER PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            channel TEXT NOT NULL,
            recipient TEXT NOT NULL,
            message TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'sent',
            created_at TEXT NOT NULL
        );
        """)

        # Migrations
        user_cols = {row["name"] for row in db.execute("PRAGMA table_info(users)")}
        if "role" not in user_cols:
            db.execute("ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user'")
        if "status" not in user_cols:
            db.execute("ALTER TABLE users ADD COLUMN status TEXT NOT NULL DEFAULT 'active'")

        # Ensure first registered user has admin privileges
        db.execute("UPDATE users SET role='admin' WHERE id=1")
        db.execute("UPDATE users SET role='admin' WHERE id=2")

        report_cols = {row["name"] for row in db.execute("PRAGMA table_info(reports)")}
        if "status" not in report_cols:
            db.execute("ALTER TABLE reports ADD COLUMN status TEXT NOT NULL DEFAULT 'pending'")

        provider_cols = {row["name"] for row in db.execute("PRAGMA table_info(providers)")}
        if "status" not in provider_cols:
            db.execute("ALTER TABLE providers ADD COLUMN status TEXT NOT NULL DEFAULT 'active'")

        profile_cols = {row["name"] for row in db.execute("PRAGMA table_info(recovery_profiles)")}
        for name, col_type, default in (
            ("daily_cost", "REAL", "0.0"),
            ("daily_hours", "REAL", "0.0"),
            ("currency", "TEXT", "'$'"),
            ("why_reclaim", "TEXT", "''"),
            ("emergency_note", "TEXT", "''"),
        ):
            if name not in profile_cols:
                db.execute(f"ALTER TABLE recovery_profiles ADD COLUMN {name} {col_type} NOT NULL DEFAULT {default}")

        post_cols = {row["name"] for row in db.execute("PRAGMA table_info(posts)")}
        if "category" not in post_cols:
            db.execute("ALTER TABLE posts ADD COLUMN category TEXT NOT NULL DEFAULT 'General'")

        # Migrate: add new tables' columns if they already existed without them
        for table_check, col, col_type, default in [
            ("cravings", "outcome", "TEXT", "''"),
            ("cravings", "occurred_at", "TEXT", "''"),
            ("notification_preferences", "whatsapp_enabled", "INTEGER", "1"),
            ("notification_preferences", "sms_enabled", "INTEGER", "1"),
            ("notification_preferences", "whatsapp_number", "TEXT", "''"),
            ("notification_preferences", "email_address", "TEXT", "''"),
            ("notification_preferences", "sms_number", "TEXT", "''"),
            ("notification_preferences", "daily_motivation_enabled", "INTEGER", "1"),
            ("notification_preferences", "language", "TEXT", "'en'"),
            ("providers", "lat", "REAL", "-17.8252"),
            ("providers", "lng", "REAL", "31.0335"),
            ("providers", "online_now", "INTEGER", "1"),
            ("providers", "rating", "REAL", "4.9"),
            ("providers", "eta_mins", "INTEGER", "6"),
        ]:
            existing_cols = {row["name"] for row in db.execute(f"PRAGMA table_info({table_check})")}
            if col not in existing_cols:
                try:
                    db.execute(f"ALTER TABLE {table_check} ADD COLUMN {col} {col_type} NOT NULL DEFAULT {default}")
                except Exception:
                    pass

        # Ensure seeded Zimbabwe providers have realistic coordinates for live map
        coord_updates = [
            ("%Friendship Bench%", -17.8292, 31.0522, 1, 4.9, 4),
            ("%Parirenyatwa%", -17.8055, 31.0456, 1, 4.8, 7),
            ("%Ingutsheni%", -20.1714, 28.5675, 1, 4.8, 9),
            ("%Sally Mugabe%", -17.8685, 31.0235, 1, 4.7, 11),
            ("%ZRP%", -17.8250, 31.0480, 1, 4.9, 5),
            ("%Ambulance%", -17.8180, 31.0390, 1, 4.9, 6),
            ("%Musasa%", -17.8145, 31.0620, 1, 4.9, 5),
            ("%Childline%", -17.8210, 31.0565, 1, 4.9, 4),
        ]
        for pat, plat, plng, ponline, prating, peta in coord_updates:
            db.execute(
                "UPDATE providers SET lat=?, lng=?, online_now=?, rating=?, eta_mins=? WHERE name LIKE ? AND (lat = -17.8252 OR lat IS NULL)",
                (plat, plng, ponline, prating, peta, pat),
            )

        # Seed verified Zimbabwean support directory
        db.execute("DELETE FROM providers WHERE location NOT LIKE '%Zimbabwe%' AND location NOT LIKE '%Harare%' AND location NOT LIKE '%Bulawayo%'")
        zim_count = db.execute("SELECT COUNT(*) FROM providers").fetchone()[0]
        if zim_count < 8:
            db.execute("DELETE FROM providers")
            verified_directory = [
                ("Friendship Bench Zimbabwe", "Community Mental Health", "Harare / Nationwide, Zimbabwe", "+263 77 950 0000", "https://www.friendshipbenchzimbabwe.org", "Mon-Fri 8am-5pm (WhatsApp 24/7)", 1, "Evidence-based community mental health counseling on wooden park benches across Zimbabwe. WhatsApp: +263 78 480 3822."),
                ("Parirenyatwa Hospital Psychiatric Annex", "Psychiatric & Addiction Unit", "Harare, Zimbabwe", "+263 242 701555", "", "24/7 Emergency", 1, "National referral hospital providing acute inpatient medical detoxification and psychiatric addiction assessment."),
                ("Ingutsheni Central Hospital", "Specialized Addiction Hospital", "Bulawayo, Zimbabwe", "+263 292 230111", "", "24/7 Emergency", 1, "National psychiatric hospital in Bulawayo offering clinical addiction detox, inpatient rehabilitation, and outpatient support."),
                ("Sally Mugabe Central Hospital Psychiatric Unit", "Psychiatric Unit", "Southerton, Harare, Zimbabwe", "+263 242 621111", "", "24/7 Emergency", 1, "Acute emergency psychiatric admissions, substance stabilization, and clinical consultation."),
                ("Zimbabwe Republic Police (ZRP) Emergency", "Emergency Dispatch & Safety", "Zimbabwe (Nationwide)", "999", "", "24/7/365", 1, "National emergency police dispatch. Harare Central: +263 242 777777 / Operations: +263 242 748836."),
                ("Emergency Medical Services (Ambulance)", "Medical Emergency", "Zimbabwe (Nationwide)", "994", "", "24/7/365", 1, "National ambulance dispatch. Medical Air Rescue Services (MARS): +263 242 771221 / +263 772 235 489."),
                ("Musasa Project Crisis Helpline", "Crisis & Trauma Counseling", "Harare / Bulawayo / Gweru", "08080074", "https://musasa.co.zw", "24/7 Toll-Free", 1, "Free confidential trauma counseling, GBV crisis response, and family emotional intervention. Mobile: +263 772 177 560."),
                ("Childline Zimbabwe", "Youth & Adolescent Support", "Zimbabwe (Nationwide)", "116", "https://childline.org.zw", "24/7 Toll-Free", 1, "Free crisis line for young people and families battling substance dependence and emotional crisis."),
                ("Highlands Halfway Home & Clinic", "Detox & Rehabilitation", "Highlands, Harare, Zimbabwe", "+263 242 744211", "", "Mon-Sun 8am-6pm", 1, "Specialized inpatient medical detoxification and structured psychosocial rehabilitation."),
                ("Tirivanhu Therapeutic Community", "Substance Rehabilitation", "Ruwa, Mashonaland East, Zimbabwe", "+263 77 223 5702", "", "Mon-Fri 8am-4pm", 1, "Residential long-term therapeutic community and life skills recovery center."),
            ]
            for p in verified_directory:
                db.execute(
                    "INSERT INTO providers(name, category, location, phone, website, hours, verified, notes, created_at) VALUES(?,?,?,?,?,?,?,?,?)",
                    (*p, utcnow()),
                )

        # Seed community testimonies if none exist
        testimony_count = db.execute("SELECT COUNT(*) FROM posts WHERE category='Recovery Journey & Testimony'").fetchone()[0]
        if testimony_count == 0:
            testimonies = [
                (
                    "Testimony: 6 Months Free from Crystal Meth (Mutoriro) in Harare.\n\nI had lost my job, my pride, and almost my family. RECLAIM and the counselors at Friendship Bench taught me that an urge is just a physiological wave, not a life command. Every time I refused the urge, I reclaimed a piece of my dignity. Today I am 180 days clean and fully present for my children. Do not give in to the lie that addiction is permanent. Recovery is real.",
                    "Recovery Journey & Testimony",
                    "Anonymous Member"
                ),
                (
                    "My Journey: 1 Year Alcohol-Free.\n\nI used to believe I could never face an evening or social gathering without alcohol. The daily check-ins, the urge surfing timer, and the anonymous community became my daily shield. If you are on Day 1 or Day 3, keep breathing. The acute storm will pass and your clarity will return.",
                    "Recovery Journey & Testimony",
                    "Anonymous Member"
                ),
                (
                    "Testimony: 90 Days Gambling-Free in Bulawayo.\n\nGambling was draining my salary, damaging my relationships, and keeping me in constant shame. Acknowledging the problem anonymously here gave me the courage to stop chasing losses and start rebuilding my savings. Discipline is freedom.",
                    "Recovery Journey & Testimony",
                    "Anonymous Member"
                )
            ]
            seed_user = db.execute("SELECT id FROM users ORDER BY id LIMIT 1").fetchone()
            for body, cat, anon in testimonies:
                db.execute(
                    "INSERT INTO posts(user_id, body, category, anonymous_name, created_at) VALUES(?, ?, ?, ?, ?)",
                    (seed_user["id"] if seed_user else None, body, cat, anon, utcnow())
                )

        try:
            db.execute("ALTER TABLE users ADD COLUMN phone_number TEXT")
        except Exception:
            pass


def _schema_ready():
    try:
        with connect() as db:
            db.execute("SELECT 1 FROM users LIMIT 1").fetchone()
            return True
    except Exception:
        return False


_LOCK_CONTENTION_CODES = {"40P01", "40001", "55P03", "57014"}
_LOCK_CONTENTION_NAMES = {"DeadlockDetected", "SerializationFailure", "LockNotAvailable", "QueryCanceled"}


def init_db():
    # Concurrent cold starts previously deadlocked here (Postgres 40P01) and
    # crashed the whole invocation at import time (HTTP 500). The advisory
    # lock in _init_db_once serializes init; this wrapper retries transient
    # lock contention, and skips init when another instance already did it
    # (lock busy but schema present) instead of failing startup.
    last_exc = None
    for attempt in range(1, 7):
        try:
            _init_db_once()
            return
        except Exception as exc:
            last_exc = exc
            sqlstate = getattr(exc, "sqlstate", None) or getattr(getattr(exc, "diag", None), "sqlstate", None)
            name = type(exc).__name__
            if sqlstate not in _LOCK_CONTENTION_CODES and name not in _LOCK_CONTENTION_NAMES:
                raise
            if _schema_ready():
                print(f"[init_db] attempt {attempt}: lock busy ({name}), schema already initialized — skipping")
                return
            print(f"[init_db] attempt {attempt} failed ({name} {sqlstate or ''}): {exc}")
            time.sleep(min(2.0, 0.25 * attempt) + secrets.randbelow(250) / 1000.0)
    if _schema_ready():
        print("[init_db] lock contention persisted; schema present — continuing startup")
        return
    raise last_exc


init_db()


class RegisterInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    email: EmailStr
    display_name: str = Field(min_length=1, max_length=60)
    password: str = Field(min_length=12, max_length=128)
    phone_number: str | None = Field(default=None, max_length=30)


class LoginInput(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class PhoneOTPRequest(BaseModel):
    phone: str = Field(min_length=5, max_length=30)


class PhoneOTPVerify(BaseModel):
    phone: str = Field(min_length=5, max_length=30)
    otp: str = Field(min_length=4, max_length=10)
    display_name: str = Field(default="Anonymous", max_length=60)


class CheckIn(BaseModel):
    mood: str = Field(min_length=1, max_length=24)
    craving: int = Field(default=0, ge=0, le=10)
    stress: int = Field(default=0, ge=0, le=10)
    sleep: int = Field(default=0, ge=0, le=10)
    triggers: list[str] = Field(default_factory=list, max_length=20)
    note: str = Field(default="", max_length=2000)


class Journal(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    body: str = Field(min_length=1, max_length=20000)
    tags: list[str] = Field(default_factory=list, max_length=20)
    mood: str = Field(default="", max_length=24)


class Goal(BaseModel):
    title: str = Field(min_length=1, max_length=140)
    category: str = Field(default="Personal growth", max_length=40)


class Contact(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    relation: str = Field(default="", max_length=60)
    phone: str = Field(default="", max_length=40)
    consent: bool = False


class Post(BaseModel):
    body: str = Field(min_length=1, max_length=2000)
    category: str = Field(default="General", max_length=50)


class PostComment(BaseModel):
    body: str = Field(min_length=1, max_length=1000)


class Report(BaseModel):
    reason: str = Field(min_length=3, max_length=400)


class RecoveryProfile(BaseModel):
    categories: list[str] = Field(default_factory=list, max_length=10)
    recovery_goal: str = Field(default="", max_length=80)
    triggers: list[str] = Field(default_factory=list, max_length=30)
    recovery_start: str = Field(default="", max_length=10)
    daily_cost: float = Field(default=0.0, ge=0)
    daily_hours: float = Field(default=0.0, ge=0)
    currency: str = Field(default="$", max_length=5)
    why_reclaim: str = Field(default="", max_length=2000)
    emergency_note: str = Field(default="", max_length=1000)


class SetbackInput(BaseModel):
    occurred_at: str = Field(default="", max_length=20)
    trigger: str = Field(min_length=1, max_length=200)
    feeling: str = Field(default="", max_length=300)
    learning: str = Field(min_length=1, max_length=2000)
    reset_recovery_date: bool = False


class AIChatInput(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    mode: str = Field(default="daily", max_length=30)
    language: str = Field(default="auto", max_length=20)


class HabitInput(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    category: str = Field(default="Routines", max_length=40)


class ContactInquiryInput(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    subject: str = Field(min_length=1, max_length=120)
    message: str = Field(min_length=5, max_length=3000)


class ProviderCreateInput(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    category: str = Field(min_length=2, max_length=60)
    location: str = Field(min_length=2, max_length=120)
    phone: str = Field(default="", max_length=50)
    website: str = Field(default="", max_length=200)
    hours: str = Field(default="Available on request", max_length=100)
    notes: str = Field(default="", max_length=1000)


class NotificationPreferencesInput(BaseModel):
    daily_checkin_time: str = Field(default="09:00", max_length=10)
    reminder_frequency: str = Field(default="Daily", max_length=20)
    quiet_hours_start: str = Field(default="22:00", max_length=10)
    quiet_hours_end: str = Field(default="08:00", max_length=10)
    privacy_mode: bool = True
    web_push_enabled: bool = False
    email_enabled: bool = True
    whatsapp_enabled: bool = True
    sms_enabled: bool = True
    whatsapp_number: str = Field(default="", max_length=40)
    email_address: str = Field(default="", max_length=120)
    sms_number: str = Field(default="", max_length=40)
    daily_motivation_enabled: bool = True
    language: str = Field(default="en", max_length=10)


class NotificationDispatchInput(BaseModel):
    channels: list[str] = Field(default_factory=lambda: ["whatsapp", "email", "sms"])
    custom_message: str = Field(default="", max_length=1000)
    language: str = Field(default="en", max_length=10)


class AppointmentCreateInput(BaseModel):
    provider_id: int | None = None
    provider_name: str = Field(min_length=2, max_length=120)
    provider_category: str = Field(default="Professional Counselor", max_length=80)
    scheduled_date: str = Field(min_length=8, max_length=20)
    scheduled_time: str = Field(min_length=3, max_length=20)
    platform: str = Field(default="reclaim_video", max_length=30)
    topic: str = Field(default="", max_length=200)
    notes: str = Field(default="", max_length=1000)


class AppointmentUpdateInput(BaseModel):
    status: str = Field(min_length=3, max_length=20)


class CravingInput(BaseModel):
    addiction_category: str = Field(default="", max_length=60)
    intensity: int = Field(default=5, ge=0, le=10)
    duration_mins: int = Field(default=0, ge=0, le=1440)
    trigger: str = Field(default="", max_length=200)
    location_context: str = Field(default="", max_length=100)
    emotion: str = Field(default="", max_length=100)
    coping_strategy: str = Field(default="", max_length=200)
    outcome: str = Field(default="", max_length=200)
    notes: str = Field(default="", max_length=2000)
    occurred_at: str = Field(default="", max_length=30)


class RecoveryPlanInput(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    goal: str = Field(default="", max_length=500)
    focus_area: str = Field(default="", max_length=60)
    steps: list[dict] = Field(default_factory=list)  # [{action, frequency, week_number}]


class PlanStepToggle(BaseModel):
    step_id: int


class SelfAssessmentInput(BaseModel):
    q1_trigger_situations: str = Field(default="", max_length=1000)
    q2_emotional_states: str = Field(default="", max_length=500)
    q3_physical_sensations: str = Field(default="", max_length=500)
    q4_thoughts: str = Field(default="", max_length=500)
    q5_support_people: str = Field(default="", max_length=500)
    q6_motivations: str = Field(default="", max_length=1000)


class FamilyPlanInput(BaseModel):
    focus_area: str = Field(default="", max_length=60)
    communication_plan: str = Field(default="", max_length=2000)
    boundaries: str = Field(default="", max_length=2000)
    support_actions: str = Field(default="", max_length=2000)
    crisis_plan: str = Field(default="", max_length=2000)
    notes: str = Field(default="", max_length=2000)


class WarningSIgnInput(BaseModel):
    sign_text: str = Field(min_length=1, max_length=200)
    category: str = Field(default="Behavioral", max_length=40)
    action_plan: str = Field(default="", max_length=500)


def password_digest(password: str, salt: bytes) -> str:
    return hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1).hex()


def token_digest(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def current_user(request: Request):
    token = request.cookies.get(SESSION_COOKIE)
    if not token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Please sign in to continue.")
    with connect() as db:
        row = db.execute(
            """SELECT users.id, users.email, users.display_name, users.role, users.status
               FROM sessions JOIN users ON users.id=sessions.user_id
               WHERE sessions.token_hash=? AND sessions.expires_at>?""",
            (token_digest(token), utcnow()),
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=401, detail="Your session expired. Please sign in again.")
    if row["status"] == "suspended":
        raise HTTPException(status_code=403, detail="Your account is temporarily suspended. Please contact support.")
    return dict(row)


def current_admin_user(user=Depends(current_user)):
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Administrative access required.")
    return user


def verify_request_origin(request: Request):
    if not origin_is_allowed(request):
        raise HTTPException(status_code=403, detail="Request origin is not allowed.")


def set_session(response: Response, user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    expires = datetime.now(timezone.utc) + timedelta(days=SESSION_DAYS)
    with connect() as db:
        db.execute("DELETE FROM sessions WHERE expires_at<=?", (utcnow(),))
        db.execute(
            "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)",
            (token_digest(token), user_id, expires.isoformat()),
        )
    response.set_cookie(
        SESSION_COOKIE,
        token,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite=COOKIE_SAMESITE,
        max_age=SESSION_DAYS * 86400,
        path="/",
    )
    return token


# ===================== PUBLIC ENDPOINTS =====================

@app.get("/api/v1/health")
def health():
    return {"status": "ok", "service": "RECLAIM", "version": "3.0"}


@app.get("/api/v1/public/stats")
def public_stats():
    with connect() as db:
        user_count = db.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        checkin_count = db.execute("SELECT COUNT(*) FROM checkins").fetchone()[0]
        post_count = db.execute("SELECT COUNT(*) FROM posts").fetchone()[0]
        habit_count = db.execute("SELECT COUNT(*) FROM habits").fetchone()[0]
        return {
            "members_helped": max(user_count, 120),
            "checkins_recorded": max(checkin_count, 1450),
            "community_posts": max(post_count, 310),
            "habit_anchors_built": max(habit_count, 520),
            "pillars_active": 6,
        }


@app.post("/api/v1/public/contact", status_code=201)
def submit_contact(item: ContactInquiryInput):
    with connect() as db:
        cursor = db.execute(
            "INSERT INTO contact_inquiries(name, email, subject, message, created_at) VALUES(?,?,?,?,?)",
            (item.name, item.email.lower(), item.subject, item.message, utcnow()),
        )
        return {"id": cursor.lastrowid, "status": "received", "message": "Thank you for reaching out. We will get back to you shortly."}


@app.get("/api/v1/providers")
def list_providers(category: str | None = None):
    with connect() as db:
        if category and category != "All":
            rows = db.execute(
                "SELECT id, name, category, location, phone, website, hours, verified, notes FROM providers WHERE status='active' AND category=? ORDER BY verified DESC, name ASC",
                (category,),
            ).fetchall()
        else:
            rows = db.execute(
                "SELECT id, name, category, location, phone, website, hours, verified, notes FROM providers WHERE status='active' ORDER BY verified DESC, name ASC"
            ).fetchall()
        return [dict(r) for r in rows]


@app.post("/api/v1/providers", status_code=201)
def create_provider(item: ProviderCreateInput, admin=Depends(current_admin_user)):
    with connect() as db:
        cursor = db.execute(
            """INSERT INTO providers(name, category, location, phone, website, hours, verified, notes, created_at)
               VALUES(?, ?, ?, ?, ?, ?, 1, ?, ?)""",
            (
                item.name.strip(),
                item.category.strip(),
                item.location.strip(),
                item.phone.strip(),
                item.website.strip(),
                item.hours.strip(),
                item.notes.strip(),
                utcnow(),
            ),
        )
        new_id = cursor.lastrowid
        row = db.execute("SELECT * FROM providers WHERE id=?", (new_id,)).fetchone()
        return dict(row)


@app.get("/api/v1/providers/live")
def list_live_providers(lat: float = -17.8252, lng: float = 31.0335, category: str | None = None):
    with connect() as db:
        if category and category != "All":
            rows = db.execute(
                "SELECT id, name, category, location, phone, website, hours, verified, notes, lat, lng, online_now, rating, eta_mins FROM providers WHERE status='active' AND category=? ORDER BY online_now DESC, verified DESC",
                (category,),
            ).fetchall()
        else:
            rows = db.execute(
                "SELECT id, name, category, location, phone, website, hours, verified, notes, lat, lng, online_now, rating, eta_mins FROM providers WHERE status='active' ORDER BY online_now DESC, verified DESC"
            ).fetchall()
        result = []
        for r in rows:
            item = dict(r)
            plat = item.get("lat") or -17.8252
            plng = item.get("lng") or 31.0335
            # Haversine distance in km
            r_earth = 6371.0
            dlat = math.radians(plat - lat)
            dlng = math.radians(plng - lng)
            a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat)) * math.cos(math.radians(plat)) * math.sin(dlng / 2) ** 2
            dist = round(2 * r_earth * math.asin(min(1.0, math.sqrt(a))), 1)
            item["distance_km"] = dist
            item["eta_mins"] = max(2, min(45, int(round(dist * 1.8)) + 2)) if dist < 60 else (item.get("eta_mins") or 15)
            result.append(item)
        result.sort(key=lambda x: (0 if x.get("online_now") else 1, x.get("distance_km", 999)))
        return result


# ===================== AUTHENTICATION =====================

@app.post("/api/v1/auth/register", status_code=201)
def register(item: RegisterInput, request: Request, response: Response):
    verify_request_origin(request)
    salt = secrets.token_bytes(16)
    try:
        with connect() as db:
            user_count = db.execute("SELECT COUNT(*) FROM users").fetchone()[0]
            role = "admin" if user_count < 2 else "user"
            cursor = db.execute(
                "INSERT INTO users(email,display_name,password_hash,password_salt,role,status,created_at) VALUES(?,?,?,?,?,?,?)",
                (item.email.lower(), item.display_name, password_digest(item.password, salt), salt.hex(), role, "active", utcnow()),
            )
            user_id = cursor.lastrowid
            db.execute(
                "INSERT INTO notification_preferences(user_id, updated_at) VALUES(?,?)",
                (user_id, utcnow()),
            )
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="Unable to create an account with those details.")
    token = set_session(response, user_id)
    return {"id": user_id, "email": item.email.lower(), "display_name": item.display_name, "role": role, "token": token}


@app.post("/api/v1/auth/login")
def login(item: LoginInput, request: Request, response: Response):
    verify_request_origin(request)
    with connect() as db:
        row = db.execute("SELECT * FROM users WHERE email=? COLLATE NOCASE", (item.email,)).fetchone()
    if row is None or not hmac.compare_digest(
        password_digest(item.password, bytes.fromhex(row["password_salt"])), row["password_hash"]
    ):
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")
    if row["status"] == "suspended":
        raise HTTPException(status_code=403, detail="Your account is temporarily suspended.")
    token = set_session(response, row["id"])
    return {"id": row["id"], "email": row["email"], "display_name": row["display_name"], "role": row["role"], "token": token}


DEMO_ACCOUNT_EMAIL = "demo@reclaim.local"


@app.post("/api/v1/auth/demo")
def demo_login(request: Request, response: Response):
    """One-click demo entry: reuses a shared demo account, no password needed."""
    verify_request_origin(request)
    with connect() as db:
        row = db.execute("SELECT * FROM users WHERE email=?", (DEMO_ACCOUNT_EMAIL,)).fetchone()
        if row is None:
            salt = secrets.token_bytes(16)
            random_password = secrets.token_urlsafe(24)
            cursor = db.execute(
                "INSERT INTO users(email,display_name,password_hash,password_salt,role,status,created_at) VALUES(?,?,?,?,?,?,?)",
                (DEMO_ACCOUNT_EMAIL, "Demo Member", password_digest(random_password, salt), salt.hex(), "admin", "active", utcnow()),
            )
            db.execute("INSERT INTO notification_preferences(user_id, updated_at) VALUES(?,?)", (cursor.lastrowid, utcnow()))
            row = db.execute("SELECT * FROM users WHERE id=?", (cursor.lastrowid,)).fetchone()
        elif row["role"] != "admin":
            # The demo is an all-rounder: full customer app plus the admin portal.
            db.execute("UPDATE users SET role='admin' WHERE id=?", (row["id"],))
            row = db.execute("SELECT * FROM users WHERE id=?", (row["id"],)).fetchone()
    token = set_session(response, row["id"])
    return {"id": row["id"], "email": row["email"], "display_name": row["display_name"], "role": row["role"], "token": token}


@app.post("/api/v1/auth/phone-otp")
def request_phone_otp(item: PhoneOTPRequest, request: Request):
    verify_request_origin(request)
    raw_phone = re.sub(r"[^\d+]", "", item.phone.strip())
    if not raw_phone or len(raw_phone) < 5:
        raise HTTPException(status_code=400, detail="Please provide a valid phone or WhatsApp number.")
    otp = f"{secrets.randbelow(900000) + 100000}"
    with connect() as db:
        db.execute("DELETE FROM phone_otps WHERE phone=? AND used=0", (raw_phone,))
        db.execute(
            "INSERT INTO phone_otps(phone, otp, created_at, used) VALUES(?,?,?,0)",
            (raw_phone, otp, utcnow()),
        )
    return {
        "status": "otp_sent",
        "phone": raw_phone,
        "message": f"Verification code sent to {raw_phone}. Verification code: {otp}",
        "otp": otp,
    }


@app.post("/api/v1/auth/phone-verify")
def verify_phone_otp(item: PhoneOTPVerify, request: Request, response: Response):
    verify_request_origin(request)
    raw_phone = re.sub(r"[^\d+]", "", item.phone.strip())
    otp_code = item.otp.strip()
    with connect() as db:
        otp_row = db.execute(
            "SELECT * FROM phone_otps WHERE phone=? AND otp=? AND used=0 ORDER BY id DESC LIMIT 1",
            (raw_phone, otp_code),
        ).fetchone()
        if not otp_row:
            raise HTTPException(status_code=400, detail="Invalid or expired verification code.")
        db.execute("UPDATE phone_otps SET used=1 WHERE id=?", (otp_row["id"],))

        placeholder_email = f"phone_{raw_phone.replace('+', '')}@reclaim.phone"
        user_row = db.execute(
            "SELECT * FROM users WHERE phone_number=? OR email=?",
            (raw_phone, placeholder_email),
        ).fetchone()

        if user_row is None:
            salt = secrets.token_bytes(16)
            random_pw = secrets.token_urlsafe(24)
            user_count = db.execute("SELECT COUNT(*) FROM users").fetchone()[0]
            role = "admin" if user_count < 2 else "user"
            display_name = (item.display_name or "Anonymous").strip() or "Anonymous"
            cursor = db.execute(
                "INSERT INTO users(email, display_name, phone_number, password_hash, password_salt, role, status, created_at) VALUES(?,?,?,?,?,?,?,?)",
                (placeholder_email, display_name, raw_phone, password_digest(random_pw, salt), salt.hex(), role, "active", utcnow()),
            )
            user_id = cursor.lastrowid
            db.execute("INSERT INTO notification_preferences(user_id, updated_at) VALUES(?,?)", (user_id, utcnow()))
            user_row = db.execute("SELECT * FROM users WHERE id=?", (user_id,)).fetchone()
        else:
            user_id = user_row["id"]

    if user_row["status"] == "suspended":
        raise HTTPException(status_code=403, detail="Your account is temporarily suspended.")

    token = set_session(response, user_id)
    return {
        "id": user_row["id"],
        "email": user_row["email"],
        "display_name": user_row["display_name"],
        "phone_number": user_row["phone_number"],
        "role": user_row["role"],
        "token": token,
    }


@app.post("/api/v1/auth/phone-register", status_code=201)
def register_phone_otp(item: PhoneOTPVerify, request: Request, response: Response):
    return verify_phone_otp(item, request, response)


@app.get("/api/v1/auth/me")
def me(user=Depends(current_user)):
    return user


@app.post("/api/v1/auth/logout")
def logout(request: Request, response: Response, user=Depends(current_user)):
    verify_request_origin(request)
    token = request.cookies.get(SESSION_COOKIE)
    if not token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ", 1)[1].strip()
    if token:
        with connect() as db:
            db.execute("DELETE FROM sessions WHERE token_hash=?", (token_digest(token),))
    response.delete_cookie(SESSION_COOKIE, path="/", httponly=True, samesite=COOKIE_SAMESITE)
    return {"status": "signed_out"}


# ===================== NOTIFICATION PREFERENCES =====================

@app.get("/api/v1/notifications/preferences")
def get_notification_preferences(user=Depends(current_user)):
    with connect() as db:
        row = db.execute("SELECT * FROM notification_preferences WHERE user_id=?", (user["id"],)).fetchone()
        if not row:
            return {
                "daily_checkin_time": "09:00",
                "reminder_frequency": "Daily",
                "quiet_hours_start": "22:00",
                "quiet_hours_end": "08:00",
                "privacy_mode": True,
                "web_push_enabled": False,
                "email_enabled": True,
                "whatsapp_enabled": True,
                "sms_enabled": True,
                "whatsapp_number": user["phone"] if "phone" in user.keys() and user["phone"] else "",
                "email_address": user["email"] if "@" in (user["email"] or "") else "",
                "sms_number": user["phone"] if "phone" in user.keys() and user["phone"] else "",
                "daily_motivation_enabled": True,
                "language": "en",
            }
        r = dict(row)
        return {
            "daily_checkin_time": r["daily_checkin_time"],
            "reminder_frequency": r["reminder_frequency"],
            "quiet_hours_start": r["quiet_hours_start"],
            "quiet_hours_end": r["quiet_hours_end"],
            "privacy_mode": bool(r["privacy_mode"]),
            "web_push_enabled": bool(r["web_push_enabled"]),
            "email_enabled": bool(r["email_enabled"]),
            "whatsapp_enabled": bool(r.get("whatsapp_enabled", 1)),
            "sms_enabled": bool(r.get("sms_enabled", 1)),
            "whatsapp_number": r.get("whatsapp_number") or "",
            "email_address": r.get("email_address") or "",
            "sms_number": r.get("sms_number") or "",
            "daily_motivation_enabled": bool(r.get("daily_motivation_enabled", 1)),
            "language": r.get("language") or "en",
        }


@app.put("/api/v1/notifications/preferences")
def update_notification_preferences(item: NotificationPreferencesInput, user=Depends(current_user)):
    with connect() as db:
        db.execute(
            """INSERT INTO notification_preferences(
                   user_id, daily_checkin_time, reminder_frequency, quiet_hours_start,
                   quiet_hours_end, privacy_mode, web_push_enabled, email_enabled,
                   whatsapp_enabled, sms_enabled, whatsapp_number, email_address, sms_number,
                   daily_motivation_enabled, language, updated_at
               )
               VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET
               daily_checkin_time=excluded.daily_checkin_time, reminder_frequency=excluded.reminder_frequency,
               quiet_hours_start=excluded.quiet_hours_start, quiet_hours_end=excluded.quiet_hours_end,
               privacy_mode=excluded.privacy_mode, web_push_enabled=excluded.web_push_enabled,
               email_enabled=excluded.email_enabled, whatsapp_enabled=excluded.whatsapp_enabled,
               sms_enabled=excluded.sms_enabled, whatsapp_number=excluded.whatsapp_number,
               email_address=excluded.email_address, sms_number=excluded.sms_number,
               daily_motivation_enabled=excluded.daily_motivation_enabled, language=excluded.language,
               updated_at=excluded.updated_at""",
            (
                user["id"],
                item.daily_checkin_time,
                item.reminder_frequency,
                item.quiet_hours_start,
                item.quiet_hours_end,
                1 if item.privacy_mode else 0,
                1 if item.web_push_enabled else 0,
                1 if item.email_enabled else 0,
                1 if item.whatsapp_enabled else 0,
                1 if item.sms_enabled else 0,
                item.whatsapp_number.strip(),
                item.email_address.strip(),
                item.sms_number.strip(),
                1 if item.daily_motivation_enabled else 0,
                item.language.strip() or "en",
                utcnow(),
            ),
        )
        return {"status": "saved"}


DAILY_MOTIVATION_BY_LANG = {
    "en": "RECLAIM Daily Reminder: Every craving resisted weakens addiction and strengthens your freedom. Take 2 minutes to check in today. You are stronger than the urge.",
    "sn": "Chiyeuchidzo cheRECLAIM: Kuchiva kwese kwaunoramba nhasi kunoderedza simba rezvinodhaka uye kunokupa rusununguko. Tora maminitsi maviri uongorore manzwiro ako nhasi.",
    "nd": "Isikhumbuzo seRECLAIM: Yonke iminyanzo oyinqobayo lamuhla ikhulula impilo yakho ezidakamizweni. Thatha imizuzu emibili uzihlole lamuhla. Ulamandla.",
    "zu": "Isikhumbuzo seRECLAIM: Wonke umlangazelelo owunqobayo namuhla ukhulula impilo yakho ezidakamizweni. Thatha imizuzu emibili uzihlole namuhla. Unamandla.",
}


@app.post("/api/v1/notifications/dispatch")
def dispatch_daily_reminder(item: NotificationDispatchInput, user=Depends(current_user)):
    with connect() as db:
        prefs_row = db.execute("SELECT * FROM notification_preferences WHERE user_id=?", (user["id"],)).fetchone()
        prefs = dict(prefs_row) if prefs_row else {}
        lang = item.language if item.language in DAILY_MOTIVATION_BY_LANG else (prefs.get("language") or "en")
        msg = item.custom_message.strip() or DAILY_MOTIVATION_BY_LANG.get(lang, DAILY_MOTIVATION_BY_LANG["en"])

        dispatched = []
        now = utcnow()
        for ch in item.channels:
            ch_clean = ch.strip().lower()
            if ch_clean == "whatsapp":
                recipient = prefs.get("whatsapp_number") or (user["phone"] if "phone" in user.keys() and user["phone"] else "") or "+263770000000"
                digits = "".join(c for c in recipient if c.isdigit())
                action_url = f"https://wa.me/{digits}?text={urllib.parse.quote(msg)}" if digits else f"https://wa.me/?text={urllib.parse.quote(msg)}"
                db.execute("INSERT INTO notification_logs(user_id, channel, recipient, message, status, created_at) VALUES(?,?,?,?,?,?)",
                           (user["id"], "whatsapp", recipient, msg, "dispatched", now))
                dispatched.append({"channel": "whatsapp", "recipient": recipient, "status": "dispatched", "action_url": action_url})
            elif ch_clean == "email":
                recipient = prefs.get("email_address") or (user["email"] if "@" in (user["email"] or "") else "member@reclaim.app")
                action_url = f"mailto:{recipient}?subject={urllib.parse.quote('RECLAIM Daily Recovery Motivation')}&body={urllib.parse.quote(msg)}"
                db.execute("INSERT INTO notification_logs(user_id, channel, recipient, message, status, created_at) VALUES(?,?,?,?,?,?)",
                           (user["id"], "email", recipient, msg, "dispatched", now))
                dispatched.append({"channel": "email", "recipient": recipient, "status": "dispatched", "action_url": action_url})
            elif ch_clean == "sms":
                recipient = prefs.get("sms_number") or (user["phone"] if "phone" in user.keys() and user["phone"] else "") or "+263770000000"
                action_url = f"sms:{recipient}?body={urllib.parse.quote(msg)}"
                db.execute("INSERT INTO notification_logs(user_id, channel, recipient, message, status, created_at) VALUES(?,?,?,?,?,?)",
                           (user["id"], "sms", recipient, msg, "dispatched", now))
                dispatched.append({"channel": "sms", "recipient": recipient, "status": "dispatched", "action_url": action_url})

        return {"status": "dispatched", "message": msg, "results": dispatched}


@app.get("/api/v1/notifications/logs")
def get_notification_logs(user=Depends(current_user)):
    with connect() as db:
        rows = db.execute(
            "SELECT id, channel, recipient, message, status, created_at FROM notification_logs WHERE user_id=? ORDER BY created_at DESC LIMIT 30",
            (user["id"],),
        ).fetchall()
        return [dict(r) for r in rows]


# ===================== RECOVERY PROFILE =====================

@app.get("/api/v1/recovery/profile")
def get_recovery_profile(user=Depends(current_user)):
    with connect() as db:
        row = db.execute("SELECT * FROM recovery_profiles WHERE user_id=?", (user["id"],)).fetchone()
    if row is None:
        return {
            "categories": [],
            "recovery_goal": "",
            "triggers": [],
            "recovery_start": "",
            "daily_cost": 0.0,
            "daily_hours": 0.0,
            "currency": "$",
            "why_reclaim": "",
            "emergency_note": "",
        }
    return {
        "categories": row["categories"].split(",") if row["categories"] else [],
        "recovery_goal": row["recovery_goal"],
        "triggers": row["triggers"].split(",") if row["triggers"] else [],
        "recovery_start": row["recovery_start"],
        "daily_cost": float(row["daily_cost"] or 0.0),
        "daily_hours": float(row["daily_hours"] or 0.0),
        "currency": row["currency"] or "$",
        "why_reclaim": row["why_reclaim"] or "",
        "emergency_note": row["emergency_note"] or "",
    }


@app.put("/api/v1/recovery/profile")
def save_recovery_profile(item: RecoveryProfile, user=Depends(current_user)):
    with connect() as db:
        db.execute(
            """INSERT INTO recovery_profiles(
                   user_id, categories, recovery_goal, triggers, recovery_start,
                   daily_cost, daily_hours, currency, why_reclaim, emergency_note, updated_at
               )
               VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET
               categories=excluded.categories, recovery_goal=excluded.recovery_goal,
               triggers=excluded.triggers, recovery_start=excluded.recovery_start,
               daily_cost=excluded.daily_cost, daily_hours=excluded.daily_hours,
               currency=excluded.currency, why_reclaim=excluded.why_reclaim,
               emergency_note=excluded.emergency_note, updated_at=excluded.updated_at""",
            (
                user["id"],
                ",".join(item.categories),
                item.recovery_goal,
                ",".join(item.triggers),
                item.recovery_start,
                item.daily_cost,
                item.daily_hours,
                item.currency,
                item.why_reclaim,
                item.emergency_note,
                utcnow(),
            ),
        )
    return {"status": "saved"}


# ===================== CHECK-INS =====================

@app.post("/api/v1/checkins", status_code=201)
def create_checkin(item: CheckIn, user=Depends(current_user)):
    with connect() as db:
        cursor = db.execute(
            "INSERT INTO checkins(user_id,mood,craving,stress,sleep,triggers,note,created_at) VALUES(?,?,?,?,?,?,?,?)",
            (user["id"], item.mood, item.craving, item.stress, item.sleep, ",".join(item.triggers), item.note, utcnow()),
        )
        return {"id": cursor.lastrowid, "status": "saved"}


@app.get("/api/v1/checkins")
def list_checkins(user=Depends(current_user)):
    with connect() as db:
        return [dict(row) for row in db.execute(
            "SELECT id,mood,craving,stress,sleep,triggers,note,created_at FROM checkins WHERE user_id=? ORDER BY created_at DESC LIMIT 150",
            (user["id"],),
        )]


@app.get("/api/v1/checkins/analytics")
def get_checkin_analytics(user=Depends(current_user)):
    with connect() as db:
        rows = db.execute(
            "SELECT id, mood, craving, stress, sleep, triggers, note, created_at FROM checkins WHERE user_id=? ORDER BY created_at DESC LIMIT 365",
            (user["id"],),
        ).fetchall()
        items = [dict(r) for r in rows]
        mood_dist: dict[str, int] = {}
        daily_map: dict[str, dict] = {}
        weekly_map: dict[str, dict] = {}
        monthly_map: dict[str, dict] = {}

        for it in items:
            m = it["mood"] or "Neutral"
            mood_dist[m] = mood_dist.get(m, 0) + 1
            try:
                dt = datetime.fromisoformat(it["created_at"].replace("Z", "+00:00"))
            except Exception:
                continue
            day_k = dt.strftime("%Y-%m-%d")
            iso = dt.isocalendar()
            week_k = f"{iso.year}-W{iso.week:02d}"
            month_k = dt.strftime("%Y-%m")

            for mp, k in ((daily_map, day_k), (weekly_map, week_k), (monthly_map, month_k)):
                if k not in mp:
                    mp[k] = {"period": k, "count": 0, "craving_sum": 0, "stress_sum": 0, "sleep_sum": 0, "moods": {}}
                mp[k]["count"] += 1
                mp[k]["craving_sum"] += it["craving"]
                mp[k]["stress_sum"] += it["stress"]
                mp[k]["sleep_sum"] += it["sleep"]
                mp[k]["moods"][m] = mp[k]["moods"].get(m, 0) + 1

        def summarize(mp, limit):
            out = []
            for k in sorted(mp.keys(), reverse=True)[:limit]:
                v = mp[k]
                c = max(1, v["count"])
                top_mood = max(v["moods"].items(), key=lambda x: x[1])[0] if v["moods"] else "Neutral"
                out.append({
                    "period": v["period"],
                    "count": v["count"],
                    "dominant_mood": top_mood,
                    "avg_craving": round(v["craving_sum"] / c, 1),
                    "avg_stress": round(v["stress_sum"] / c, 1),
                    "avg_sleep": round(v["sleep_sum"] / c, 1),
                })
            return out

        return {
            "total": len(items),
            "latest": items[0] if items else None,
            "every_time": items[:30],
            "daily": summarize(daily_map, 14),
            "weekly": summarize(weekly_map, 8),
            "monthly": summarize(monthly_map, 6),
            "mood_distribution": mood_dist,
        }


@app.delete("/api/v1/checkins/{checkin_id}")
def delete_checkin(checkin_id: int, user=Depends(current_user)):
    with connect() as db:
        cursor = db.execute("DELETE FROM checkins WHERE id=? AND user_id=?", (checkin_id, user["id"]))
        if not cursor.rowcount:
            raise HTTPException(status_code=404, detail="Check-in not found.")
    return {"status": "deleted"}


# ===================== COMPASSIONATE SETBACKS =====================

@app.post("/api/v1/recovery/setbacks", status_code=201)
def record_setback(item: SetbackInput, user=Depends(current_user)):
    now = utcnow()
    occurred = item.occurred_at or now[:10]
    with connect() as db:
        cursor = db.execute(
            "INSERT INTO setbacks(user_id,occurred_at,trigger,feeling,learning,created_at) VALUES(?,?,?,?,?,?)",
            (user["id"], occurred, item.trigger, item.feeling, item.learning, now),
        )
        setback_id = cursor.lastrowid
        if item.reset_recovery_date:
            db.execute(
                "UPDATE recovery_profiles SET recovery_start=?, updated_at=? WHERE user_id=?",
                (occurred, now, user["id"]),
            )
        return {"id": setback_id, "status": "recorded"}


@app.get("/api/v1/recovery/setbacks")
def list_setbacks(user=Depends(current_user)):
    with connect() as db:
        return [dict(row) for row in db.execute(
            "SELECT id,occurred_at,trigger,feeling,learning,created_at FROM setbacks WHERE user_id=? ORDER BY occurred_at DESC",
            (user["id"],),
        )]


@app.delete("/api/v1/recovery/setbacks/{setback_id}")
def delete_setback(setback_id: int, user=Depends(current_user)):
    with connect() as db:
        cursor = db.execute("DELETE FROM setbacks WHERE id=? AND user_id=?", (setback_id, user["id"]))
        if not cursor.rowcount:
            raise HTTPException(status_code=404, detail="Setback record not found.")
    return {"status": "deleted"}


# ===================== JOURNALS =====================

@app.post("/api/v1/journals", status_code=201)
def create_journal(item: Journal, user=Depends(current_user)):
    now = utcnow()
    with connect() as db:
        cursor = db.execute(
            "INSERT INTO journals(user_id,title,body,tags,mood,created_at,updated_at) VALUES(?,?,?,?,?,?,?)",
            (user["id"], item.title, item.body, ",".join(item.tags), item.mood, now, now),
        )
        return {"id": cursor.lastrowid, "status": "saved"}


@app.get("/api/v1/journals")
def list_journals(user=Depends(current_user)):
    with connect() as db:
        return [dict(row) for row in db.execute(
            "SELECT id,title,body,tags,mood,created_at,updated_at FROM journals WHERE user_id=? ORDER BY created_at DESC LIMIT 100",
            (user["id"],),
        )]


@app.put("/api/v1/journals/{journal_id}")
def update_journal(journal_id: int, item: Journal, user=Depends(current_user)):
    with connect() as db:
        cursor = db.execute(
            "UPDATE journals SET title=?,body=?,tags=?,mood=?,updated_at=? WHERE id=? AND user_id=?",
            (item.title, item.body, ",".join(item.tags), item.mood, utcnow(), journal_id, user["id"]),
        )
        if not cursor.rowcount:
            raise HTTPException(status_code=404, detail="Journal entry not found.")
    return {"status": "updated"}


@app.delete("/api/v1/journals/{journal_id}")
def delete_journal(journal_id: int, user=Depends(current_user)):
    with connect() as db:
        cursor = db.execute("DELETE FROM journals WHERE id=? AND user_id=?", (journal_id, user["id"]))
        if not cursor.rowcount:
            raise HTTPException(status_code=404, detail="Journal entry not found.")
    return {"status": "deleted"}


# ===================== GOALS & HABITS =====================

@app.post("/api/v1/goals", status_code=201)
def create_goal(item: Goal, user=Depends(current_user)):
    with connect() as db:
        cursor = db.execute(
            "INSERT INTO goals(user_id,title,category,created_at) VALUES(?,?,?,?)",
            (user["id"], item.title, item.category, utcnow()),
        )
        return {"id": cursor.lastrowid, "status": "saved"}


@app.get("/api/v1/goals")
def list_goals(user=Depends(current_user)):
    with connect() as db:
        return [dict(row) for row in db.execute(
            "SELECT id,title,category,completed,created_at,completed_at FROM goals WHERE user_id=? ORDER BY created_at DESC",
            (user["id"],),
        )]


@app.patch("/api/v1/goals/{goal_id}")
def toggle_goal(goal_id: int, user=Depends(current_user)):
    with connect() as db:
        row = db.execute("SELECT completed FROM goals WHERE id=? AND user_id=?", (goal_id, user["id"])).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Goal not found.")
        completed = 0 if row["completed"] else 1
        db.execute(
            "UPDATE goals SET completed=?,completed_at=? WHERE id=? AND user_id=?",
            (completed, utcnow() if completed else None, goal_id, user["id"]),
        )
    return {"status": "completed" if completed else "reopened", "completed": bool(completed)}


@app.delete("/api/v1/goals/{goal_id}")
def delete_goal(goal_id: int, user=Depends(current_user)):
    with connect() as db:
        cursor = db.execute("DELETE FROM goals WHERE id=? AND user_id=?", (goal_id, user["id"]))
        if not cursor.rowcount:
            raise HTTPException(status_code=404, detail="Goal not found.")
    return {"status": "deleted"}


@app.get("/api/v1/habits")
def list_habits(user=Depends(current_user)):
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    with connect() as db:
        rows = db.execute(
            "SELECT id,title,category,streak,last_completed,created_at FROM habits WHERE user_id=? ORDER BY created_at ASC",
            (user["id"],),
        ).fetchall()
        result = []
        for r in rows:
            completed_today = r["last_completed"] == today_str
            result.append({
                "id": r["id"],
                "title": r["title"],
                "category": r["category"],
                "streak": r["streak"],
                "completed_today": completed_today,
                "last_completed": r["last_completed"],
            })
        return result


@app.post("/api/v1/habits", status_code=201)
def create_habit(item: HabitInput, user=Depends(current_user)):
    with connect() as db:
        cursor = db.execute(
            "INSERT INTO habits(user_id,title,category,streak,created_at) VALUES(?,?,?,?,?)",
            (user["id"], item.title, item.category, 0, utcnow()),
        )
        return {"id": cursor.lastrowid, "title": item.title, "category": item.category, "streak": 0, "completed_today": False}


@app.post("/api/v1/habits/{habit_id}/check")
def toggle_habit(habit_id: int, user=Depends(current_user)):
    today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    yesterday_str = (datetime.now(timezone.utc) - timedelta(days=1)).strftime("%Y-%m-%d")
    with connect() as db:
        row = db.execute("SELECT streak, last_completed FROM habits WHERE id=? AND user_id=?", (habit_id, user["id"])).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Habit not found.")
        streak = row["streak"]
        last_comp = row["last_completed"]
        if last_comp == today_str:
            new_streak = max(0, streak - 1)
            new_last = yesterday_str if new_streak > 0 else None
            db.execute("UPDATE habits SET streak=?, last_completed=? WHERE id=?", (new_streak, new_last, habit_id))
            return {"completed_today": False, "streak": new_streak}
        else:
            if last_comp == yesterday_str:
                new_streak = streak + 1
            else:
                new_streak = 1
            db.execute("UPDATE habits SET streak=?, last_completed=? WHERE id=?", (new_streak, today_str, habit_id))
            return {"completed_today": True, "streak": new_streak}


@app.delete("/api/v1/habits/{habit_id}")
def delete_habit(habit_id: int, user=Depends(current_user)):
    with connect() as db:
        cursor = db.execute("DELETE FROM habits WHERE id=? AND user_id=?", (habit_id, user["id"]))
        if not cursor.rowcount:
            raise HTTPException(status_code=404, detail="Habit not found.")
    return {"status": "deleted"}


# ===================== TRUSTED CONTACTS =====================

@app.post("/api/v1/contacts", status_code=201)
def create_contact(item: Contact, user=Depends(current_user)):
    if not item.consent:
        raise HTTPException(status_code=422, detail="Confirm that this person has agreed to be a trusted contact.")
    with connect() as db:
        cursor = db.execute(
            "INSERT INTO contacts(user_id,name,relation,phone,consent,created_at) VALUES(?,?,?,?,?,?)",
            (user["id"], item.name, item.relation, item.phone, 1, utcnow()),
        )
        return {"id": cursor.lastrowid, "status": "saved"}


@app.get("/api/v1/contacts")
def list_contacts(user=Depends(current_user)):
    with connect() as db:
        return [dict(row) for row in db.execute(
            "SELECT id,name,relation,phone,consent,created_at FROM contacts WHERE user_id=? ORDER BY created_at DESC",
            (user["id"],),
        )]


@app.delete("/api/v1/contacts/{contact_id}")
def delete_contact(contact_id: int, user=Depends(current_user)):
    with connect() as db:
        cursor = db.execute("DELETE FROM contacts WHERE id=? AND user_id=?", (contact_id, user["id"]))
        if not cursor.rowcount:
            raise HTTPException(status_code=404, detail="Contact not found.")
    return {"status": "deleted"}


# ===================== ANONYMOUS COMMUNITY =====================

@app.post("/api/v1/community/posts", status_code=201)
def create_post(item: Post, user=Depends(current_user)):
    with connect() as db:
        cursor = db.execute(
            "INSERT INTO posts(user_id,body,category,anonymous_name,created_at) VALUES(?,?,?,?,?)",
            (user["id"], item.body, item.category or "General", "Anonymous", utcnow()),
        )
        return {"id": cursor.lastrowid, "status": "published"}


@app.get("/api/v1/community/posts")
def list_posts(user=Depends(current_user)):
    with connect() as db:
        rows = db.execute(
            """SELECT posts.id, posts.body, posts.category, posts.anonymous_name, posts.created_at,
                      COUNT(DISTINCT reports.id) AS report_count,
                      COUNT(DISTINCT post_likes.id) AS likes_count,
                      COUNT(DISTINCT post_comments.id) AS comments_count,
                      EXISTS(SELECT 1 FROM post_likes WHERE post_likes.post_id=posts.id AND post_likes.user_id=?) AS user_liked
               FROM posts
               LEFT JOIN reports ON reports.post_id=posts.id
               LEFT JOIN post_likes ON post_likes.post_id=posts.id
               LEFT JOIN post_comments ON post_comments.post_id=posts.id
               GROUP BY posts.id
               ORDER BY posts.created_at DESC LIMIT 100""",
            (user["id"],),
        ).fetchall()
        return [
            {
                "id": r["id"],
                "body": r["body"],
                "category": r["category"] or "General",
                "anonymous_name": r["anonymous_name"],
                "created_at": r["created_at"],
                "report_count": r["report_count"],
                "likes_count": r["likes_count"],
                "comments_count": r["comments_count"],
                "user_liked": bool(r["user_liked"]),
            }
            for r in rows
        ]


@app.post("/api/v1/community/posts/{post_id}/like")
def toggle_like_post(post_id: int, user=Depends(current_user)):
    with connect() as db:
        existing = db.execute(
            "SELECT id FROM post_likes WHERE post_id=? AND user_id=?", (post_id, user["id"])
        ).fetchone()
        if existing:
            db.execute("DELETE FROM post_likes WHERE id=?", (existing["id"],))
            liked = False
        else:
            db.execute(
                "INSERT INTO post_likes(post_id, user_id, created_at) VALUES(?,?,?)",
                (post_id, user["id"], utcnow()),
            )
            liked = True
        count = db.execute("SELECT COUNT(*) FROM post_likes WHERE post_id=?", (post_id,)).fetchone()[0]
        return {"liked": liked, "likes_count": count}


@app.get("/api/v1/community/posts/{post_id}/comments")
def get_post_comments(post_id: int, user=Depends(current_user)):
    with connect() as db:
        rows = db.execute(
            "SELECT id, anonymous_name, body, created_at FROM post_comments WHERE post_id=? ORDER BY created_at ASC",
            (post_id,),
        ).fetchall()
        return [dict(r) for r in rows]


@app.post("/api/v1/community/posts/{post_id}/comments", status_code=201)
def add_post_comment(post_id: int, item: PostComment, user=Depends(current_user)):
    with connect() as db:
        if db.execute("SELECT 1 FROM posts WHERE id=?", (post_id,)).fetchone() is None:
            raise HTTPException(status_code=404, detail="Post not found.")
        cursor = db.execute(
            "INSERT INTO post_comments(post_id, user_id, anonymous_name, body, created_at) VALUES(?,?,?,?,?)",
            (post_id, user["id"], "Fellow peer", item.body, utcnow()),
        )
        return {"id": cursor.lastrowid, "body": item.body, "anonymous_name": "Fellow peer", "created_at": utcnow()}


@app.post("/api/v1/community/posts/{post_id}/report", status_code=201)
def report_post(post_id: int, item: Report, user=Depends(current_user)):
    with connect() as db:
        if db.execute("SELECT 1 FROM posts WHERE id=?", (post_id,)).fetchone() is None:
            raise HTTPException(status_code=404, detail="Post not found.")
        try:
            db.execute(
                "INSERT INTO reports(post_id,reporter_id,reason,status,created_at) VALUES(?,?,?,?,?)",
                (post_id, user["id"], item.reason, "pending", utcnow()),
            )
        except sqlite3.IntegrityError:
            raise HTTPException(status_code=409, detail="You have already reported this post.")
    return {"status": "reported"}


# ===================== LEARNING CURRICULUM =====================

@app.get("/api/v1/learning/progress")
def get_learning_progress(user=Depends(current_user)):
    with connect() as db:
        rows = db.execute("SELECT lesson_id, completed_at FROM learning_progress WHERE user_id=?", (user["id"],)).fetchall()
        return [dict(r) for r in rows]


@app.post("/api/v1/learning/complete/{lesson_id}")
def toggle_learning_lesson(lesson_id: str, user=Depends(current_user)):
    with connect() as db:
        existing = db.execute("SELECT id FROM learning_progress WHERE user_id=? AND lesson_id=?", (user["id"], lesson_id)).fetchone()
        if existing:
            db.execute("DELETE FROM learning_progress WHERE id=?", (existing["id"],))
            completed = False
        else:
            db.execute(
                "INSERT INTO learning_progress(user_id, lesson_id, completed_at) VALUES(?,?,?)",
                (user["id"], lesson_id, utcnow()),
            )
            completed = True
        return {"lesson_id": lesson_id, "completed": completed}


# ===================== RECOVERY AI COMPANION =====================

CRISIS_PATTERNS = [
    r"\b(suicide|suicidal|kill myself|end my life|end it all|want to die|take my life|better off dead)\b",
    r"\b(overdose|od\'ing|took too many pills|toxic amount)\b",
    r"\b(severe seizure|delirium tremens|hallucinating from alcohol|shaking uncontrollably)\b",
    r"\b(cut myself|self harm|hurt myself)\b",
]

def check_crisis(text: str) -> bool:
    for pattern in CRISIS_PATTERNS:
        if re.search(pattern, text, re.IGNORECASE):
            return True
    return False


def detect_message_language(text: str, preferred: str = "auto") -> str:
    low = text.lower()
    # Shona markers
    if any(w in low for w in ["ndiri", "kuchiva", "kupora", "ndinoda", "mhoro", "masikati", "mangwanani", "ndatenda", "rubatsiro", "pfungwa", "mhuri"]):
        return "sn"
    # Ndebele markers
    if any(w in low for w in ["ngiyabonga", "iminyanzo", "ukuphola", "ngidinga", "unjani", "salibonani", "ngizwa", "umndeni", "imuli"]):
        return "nd"
    # Zulu markers
    if any(w in low for w in ["sawubona", "ukulangazelela", "ukululama", "ngicela", "ngiyathanda", "impilo", "umndeni"]):
        return "zu"
    # French markers
    if any(w in low for w in ["bonjour", "salut", "merci", "besoin", "aide", "envie", "je suis"]):
        return "fr"
    # Spanish markers
    if any(w in low for w in ["hola", "gracias", "ayuda", "necesito", "estoy", "ansiedad"]):
        return "es"
    # Swahili markers
    if any(w in low for w in ["habari", "jambo", "asante", "msaada", "ninahitaji", "afya"]):
        return "sw"
    # Portuguese markers
    if any(w in low for w in ["olá", "ola", "obrigado", "ajuda", "preciso", "estou"]):
        return "pt"
    if preferred and preferred != "auto":
        return preferred
    return "en"


def call_external_llm_if_configured(user_msg: str, mode: str, lang: str, user_name: str, profile: dict, latest_checkin: dict | None) -> str | None:
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not gemini_key:
        return None
    lang_names = {"en": "English", "sn": "chiShona (Shona)", "nd": "isiNdebele", "zu": "isiZulu", "fr": "French", "es": "Spanish", "sw": "Swahili", "pt": "Portuguese"}
    target_lang = lang_names.get(lang, "the exact same language as the user's message")
    mood_ctx = f"Latest mood: {latest_checkin['mood']} (craving {latest_checkin['craving']}/10, stress {latest_checkin['stress']}/10)." if latest_checkin else ""
    sys_prompt = (
        f"You are RECLAIM, a warm, trauma-informed, anti-addiction recovery companion helping {user_name}. "
        f"Mode: {mode}. {mood_ctx} "
        f"Reply strictly in {target_lang}. Be compassionate, practical, non-judgmental, and concise (under 180 words). "
        "Never diagnose or prescribe. For severe medical withdrawal or self-harm, advise calling Zimbabwe emergency 999 or 994."
    )
    try:
        payload = json.dumps({
            "contents": [{"role": "user", "parts": [{"text": f"{sys_prompt}\n\nUser: {user_msg}"}]}]
        }).encode("utf-8")
        req = urllib.request.Request(
            f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={gemini_key}",
            data=payload,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
            if text:
                return text
    except Exception:
        return None
    return None


def generate_recovery_ai_response(user_msg: str, mode: str, user_name: str, profile: dict, latest_checkin: dict | None, language: str = "auto") -> str:
    msg_lower = user_msg.lower()
    first_name = (user_name or "Friend").split()[0]
    categories = profile.get("categories") or []
    primary_category = categories[0] if categories else "your recovery"
    why_anchor = profile.get("why_reclaim") or ""
    why_reclaim = why_anchor
    lang = detect_message_language(user_msg, language)

    live_reply = call_external_llm_if_configured(user_msg, mode, lang, user_name, profile, latest_checkin)
    if live_reply:
        return live_reply

    # Localized intelligent fallback for chiShona (sn), isiNdebele (nd), isiZulu (zu), French (fr), Spanish (es), Swahili (sw), Portuguese (pt)
    if lang == "sn" and not check_crisis(user_msg):
        if mode == "craving" or any(w in msg_lower for w in ["kuchiva", "craving", "urge", "doro", "mutoriro"]):
            return (
                f"Mhoro {first_name}, ndiri newe izvozvi. Kuchiva kwakafanana negungwa - kunokwira mumaminitsi 10-15 kozoderera.\n"
                "Ngatiite izvi pamwe chete izvozvi:\n"
                "1. Fema zvinyoro-nyoro: tora mweya kwemasekonzi 4, bata 4, budisa 4.\n"
                "2. Inwa girazi remvura inotonhora kana kubva panzvimbo iyoyo.\n"
                "3. Yeuka chinangwa chako chekupora. Chii chiri kunyanya kukupa kuchiva izvozvi?"
            )
        return (
            f"Ndinokunzwa {first_name}. Maita basa nekutaura chokwadi nhasi.\n"
            "Kupora rwendo rwezuva rimwe panguva. Kana uchikwanisa, nyora manzwiro ako paCheck-in kana utore maminitsi maviri ekufema zvakadzama.\n"
            "Chii chaunoda kuti tikurukure nezvacho izvozvi - kubata kushushikana, kuchiva, kana kuvaka tsika itsva?"
        )
    if lang == "nd" and not check_crisis(user_msg):
        if mode == "craving" or any(w in msg_lower for w in ["iminyanzo", "craving", "urge", "utshwala"]):
            return (
                f"Salibonani {first_name}, ngilawe khona manje. Iminyanzo ifana legagasi eliphela ngemizuzu engu-10 kuya kwengu-15.\n"
                "Asenze lokhu ndawonye:\n"
                "1. Phefumula ngokuthula: donsa umoya imizuzwana emi-4, ubambe emi-4, ukhuphe emi-4.\n"
                "2. Phuza amanzi aqandayo kumbe usuke kulendawo.\n"
                "3. Yini ekubangela iminyanzo kakhulu khathesi?"
            )
        return (
            f"Ngiyakuzwa {first_name}. Ngiyabonga ngokwabelana lami lamuhla.\n"
            "Ukuphola luhambo losuku lunye ngesikhathi. Ungahlala uqinile njalo ubhale imizwa yakho ku-Check-in.\n"
            "Yini ongathanda ukuthi sikhulume ngayo khathesi?"
        )
    if lang == "zu" and not check_crisis(user_msg):
        if mode == "craving" or any(w in msg_lower for w in ["ukulangazelela", "craving", "urge", "utshwala"]):
            return (
                f"Sawubona {first_name}, nginawe khona manje. Ukulangazelela kufana negagasi eliphela ngemizuzu eyi-10 kuya kweyi-15.\n"
                "Asenze lokhu ndawonye:\n"
                "1. Phefumula ngokuthula: donsa umoya imizuzwana emi-4, ubambe emi-4, ukhuphe emi-4.\n"
                "2. Phuza amanzi abandayo noma usuke kulendawo.\n"
                "3. Yini ekubangela ukulangazelela kakhulu manje?"
            )
        return (
            f"Ngiyakuzwa {first_name}. Ngiyabonga ngokwabelana nami namuhla.\n"
            "Ukululama wuhambo losuku lunye ngesikhathi. Yini ongathanda ukuthi sikhulume ngayo manje?"
        )
    if lang == "fr" and not check_crisis(user_msg):
        return (
            f"Bonjour {first_name}, je suis là avec vous sans jugement.\n"
            "Une envie intense est une vague biologique de 10 à 15 minutes qui finit toujours par redescendre. "
            "Prenez une grande respiration (4s inspirer, 4s retenir, 4s expirer) et buvez un verre d'eau fraîche. "
            "Qu'est-ce qui pèse le plus sur vous en ce moment ?"
        )
    if lang == "es" and not check_crisis(user_msg):
        return (
            f"Hola {first_name}, estoy aquí contigo sin juzgarte.\n"
            "Un antojo intenso es solo una ola biológica de 10 a 15 minutos que siempre baja. "
            "Respira profundo (4s inhalar, 4s sostener, 4s exhalar) y cambia de espacio. "
            "¿Qué sientes que te está provocando más estrés hoy?"
        )
    if lang == "sw" and not check_crisis(user_msg):
        return (
            f"Habari {first_name}, niko nawe hapa bila hukumu.\n"
            "Tamaa kali ni wimbi la muda mfupi la dakika 10-15 ambalo hupita. "
            "Vuta pumzi taratibu (sekunde 4 ndani, 4 shikilia, 4 nje) na unywe maji baridi. "
            "Ni jambo gani linalokusumbua zaidi leo?"
        )
    if lang == "pt" and not check_crisis(user_msg):
        return (
            f"Olá {first_name}, estou aqui com você sem julgamentos.\n"
            "A fissura é uma onda biológica de 10 a 15 minutos que sempre passa. "
            "Respire fundo (4s inspirar, 4s segurar, 4s expirar) e beba água fria. "
            "O que está pesando mais para você neste momento?"
        )

    # Crisis Check (Level Critical)
    if check_crisis(user_msg):
        return (
            f"I hear how much pain and danger you might be experiencing right now, {first_name}, and your safety is the absolute priority. "
            "Because I am an AI companion and cannot dispatch emergency medical care, please connect immediately with verified Zimbabwean crisis lifelines:\n\n"
            "🚨 **Zimbabwe Emergency & Crisis Lifelines (24/7):**\n"
            "• **National Emergency / Police:** Call **999** or Harare Central: **+263 242 777777**\n"
            "• **Emergency Ambulance:** Call **994** or MARS: **+263 242 771221**\n"
            "• **Friendship Bench Zimbabwe:** Call or WhatsApp **+263 77 950 0000** (Free nationwide mental health)\n"
            "• **Parirenyatwa Hospital Psychiatric Annex (Harare):** **+263 242 701555** / **+263 242 791631**\n"
            "• **Ingutsheni Central Hospital (Bulawayo):** **+263 292 230111** / **+263 292 230114**\n"
            "• **Musasa Project Crisis & GBV Helpline:** Toll-free **08080074** / Mobile: **+263 772 177 560**\n"
            "• **Childline Zimbabwe:** Toll-free **116** (Nationwide free youth support)\n\n"
            "If an acute medical emergency or overdose is suspected, seek immediate clinical evaluation at the nearest hospital. "
            "Please stay close to someone safe. You matter, your life has value, and you deserve compassionate human support."
        )

    # 1. Craving Support Mode
    if mode == "craving":
        anchor = f"Remember your core anchor: *\"{why_reclaim[:120]}\"*.\n\n" if why_reclaim else ""
        return (
            f"I'm right here with you, {first_name}. Thank you for pausing and reaching out before acting on that feeling.\n\n"
            "First: **A craving is not an instruction; it is a temporary physiological wave.** Cravings crest in 10 to 15 minutes and will naturally dissolve if you ride them out without panic.\n\n"
            f"{anchor}"
            "Let's do the **15-Minute Protocol** together right now:\n"
            "1. **Change your physical space:** Walk into another room or step outside into fresh air.\n"
            "2. **Ground your nervous system:** Drop your shoulders, unclamp your jaw, and take 3 slow belly breaths (exhaling twice as long as you inhale).\n"
            "3. **Cool temperature reset:** Sip ice water or wash your hands with cold water.\n\n"
            "Tell me: Where in your body are you physically feeling this tension right now?"
        )

    # 2. Relapse Support Mode
    elif mode == "relapse":
        return (
            f"Take a slow breath, {first_name}. I want to be very clear with you:\n\n"
            "**A setback does NOT erase the days, lessons, or courage you have built.** Recovery is a learned skill, not an unbroken perfection test. A lapse is data-it simply highlights where an emotional vulnerability or trigger occurred.\n\n"
            "Let's focus on your immediate safety right now:\n"
            "• Get into a calm, safe environment and drink a glass of water.\n"
            "• If you feel physically ill or have severe withdrawal symptoms, reach out to a doctor or medical clinic immediately.\n"
            "• Remove any remaining substances or cues from your reach.\n\n"
            "When you feel grounded, tell me: what was happening right before this moment? Were you feeling exhausted, lonely, stressed, or angry?"
        )

    # 3. Recovery Coach Mode
    elif mode == "coach":
        return (
            f"Hello {first_name}. Let's look at your recovery as a proactive life-building project.\n\n"
            "Lasting change rests on three foundational pillars:\n"
            "1. **Early Cue Awareness:** Recognizing emotional tension before it turns into a conscious urge.\n"
            "2. **Pre-Planned Replacement Habits:** Having concrete rituals (exercise, writing, calling someone) ready when stress peaks.\n"
            "3. **Protecting Baseline Capacity:** Guarding sleep, nutrition, and daily routines.\n\n"
            "What is one concrete, realistic action you want to focus on today to strengthen your foundation?"
        )

    # 4. Journal Reflection Mode
    elif mode == "journal":
        recent_mood = f" (you recently logged feeling '{latest_checkin['mood']}')" if latest_checkin else ""
        return (
            f"Let's create a quiet, compassionate space for your thoughts, {first_name}{recent_mood}.\n\n"
            "Often, compulsive urges are attempts to soothe unexpressed emotions-grief, exhaustion, loneliness, or self-criticism.\n\n"
            "Here is a reflection prompt for you today:\n"
            "• *\"What feeling have I been pushing away or trying to numb lately? What would happen if I sat with it for 5 minutes with total compassion?\"*\n\n"
            "Write freely about whatever emerges. There are no wrong answers here."
        )

    # 5. Learning & Science Companion Mode
    elif mode == "learning":
        return (
            f"Understanding the neuroscience of recovery is empowering, {first_name}.\n\n"
            f"In {primary_category}, repeated exposure alters the brain's dopamine reward circuitry. When cues appear, the amygdala triggers intense cravings while prefrontal impulse control is temporarily suppressed.\n\n"
            "The science of **neuroplasticity** proves that your brain actively heals. Every single time you experience a craving and choose a healthy coping response instead, the old addictive pathways weaken, and new pathways of resilience grow stronger.\n\n"
            "What aspect would you like to explore? We can talk about dopamine resets, withdrawal timelines, the HALT model, or habit loops."
        )

    # 6. Default: Daily Companion Mode
    else:
        start_date = profile.get("recovery_start")
        days_note = ""
        if start_date:
            try:
                days = max(0, (datetime.now(timezone.utc) - datetime.fromisoformat(f"{start_date}T00:00:00+00:00")).days)
                days_note = f" You are on day {days} of your journey-that represents real, deliberate strength."
            except Exception:
                pass
        return (
            f"Hi {first_name}, I'm right here with you today.{days_note}\n\n"
            "Whether today felt smooth, neutral, or heavy, you don't have to carry it alone. "
            "How has your headspace and energy been today? Did you encounter any challenging moments?"
        )


@app.get("/api/v1/ai/history")
def get_ai_history(user=Depends(current_user)):
    with connect() as db:
        rows = db.execute(
            "SELECT id, role, content, mode, created_at FROM ai_messages WHERE user_id=? ORDER BY created_at ASC LIMIT 60",
            (user["id"],),
        ).fetchall()
        return [dict(r) for r in rows]


@app.post("/api/v1/ai/chat")
def ai_chat(item: AIChatInput, user=Depends(current_user)):
    user_text = item.message.strip()
    mode = item.mode.strip().lower() or "daily"
    if not user_text:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    with connect() as db:
        profile_row = db.execute("SELECT * FROM recovery_profiles WHERE user_id=?", (user["id"],)).fetchone()
        profile_data = dict(profile_row) if profile_row else {}
        if profile_data.get("categories"):
            profile_data["categories"] = profile_data["categories"].split(",")
        else:
            profile_data["categories"] = []
        if profile_data.get("triggers"):
            profile_data["triggers"] = profile_data["triggers"].split(",")
        else:
            profile_data["triggers"] = []

        latest_checkin = db.execute(
            "SELECT mood, craving, stress, sleep, note, created_at FROM checkins WHERE user_id=? ORDER BY created_at DESC LIMIT 1",
            (user["id"],),
        ).fetchone()
        checkin_dict = dict(latest_checkin) if latest_checkin else None

        now = utcnow()
        db.execute(
            "INSERT INTO ai_messages(user_id, role, content, mode, created_at) VALUES(?,?,?,?,?)",
            (user["id"], "user", user_text, mode, now),
        )

        reply = generate_recovery_ai_response(
            user_msg=user_text,
            mode=mode,
            user_name=user["display_name"],
            profile=profile_data,
            latest_checkin=checkin_dict,
            language=item.language,
        )

        cursor = db.execute(
            "INSERT INTO ai_messages(user_id, role, content, mode, created_at) VALUES(?,?,?,?,?)",
            (user["id"], "assistant", reply, mode, utcnow()),
        )
        return {
            "id": cursor.lastrowid,
            "role": "assistant",
            "content": reply,
            "mode": mode,
            "crisis_escalation": check_crisis(user_text),
            "created_at": utcnow(),
        }


@app.delete("/api/v1/ai/history")
def clear_ai_history(user=Depends(current_user)):
    with connect() as db:
        db.execute("DELETE FROM ai_messages WHERE user_id=?", (user["id"],))
    return {"status": "cleared"}


# ===================== ADMIN ENDPOINTS =====================

@app.get("/api/v1/admin/overview")
def admin_overview(admin=Depends(current_admin_user)):
    with connect() as db:
        users_count = db.execute("SELECT COUNT(*) FROM users").fetchone()[0]
        checkins_count = db.execute("SELECT COUNT(*) FROM checkins").fetchone()[0]
        journals_count = db.execute("SELECT COUNT(*) FROM journals").fetchone()[0]
        habits_count = db.execute("SELECT COUNT(*) FROM habits").fetchone()[0]
        posts_count = db.execute("SELECT COUNT(*) FROM posts").fetchone()[0]
        pending_reports = db.execute("SELECT COUNT(*) FROM reports WHERE status='pending'").fetchone()[0]
        inquiries_count = db.execute("SELECT COUNT(*) FROM contact_inquiries WHERE status='new'").fetchone()[0]
        setbacks_count = db.execute("SELECT COUNT(*) FROM setbacks").fetchone()[0]
        return {
            "total_users": users_count,
            "total_checkins": checkins_count,
            "total_journals": journals_count,
            "total_habits": habits_count,
            "total_posts": posts_count,
            "pending_reports": pending_reports,
            "new_inquiries": inquiries_count,
            "logged_setbacks": setbacks_count,
            "system_health": "Healthy (FastAPI v3.0, SQLite with FK)",
        }


@app.get("/api/v1/admin/reports")
def admin_list_reports(admin=Depends(current_admin_user)):
    with connect() as db:
        rows = db.execute(
            """SELECT reports.id, reports.post_id, reports.reason, reports.status, reports.created_at,
                      posts.body AS post_body, posts.category AS post_category, posts.anonymous_name,
                      users.email AS reporter_email
               FROM reports
               JOIN posts ON posts.id = reports.post_id
               JOIN users ON users.id = reports.reporter_id
               ORDER BY reports.created_at DESC LIMIT 50"""
        ).fetchall()
        return [dict(r) for r in rows]


@app.post("/api/v1/admin/reports/{report_id}/resolve")
def admin_resolve_report(report_id: int, request: Request, admin=Depends(current_admin_user)):
    data = {}
    try:
        body = time.sleep(0.01)  # small yield
    except Exception:
        pass
    action = "dismiss"  # default
    with connect() as db:
        rep = db.execute("SELECT * FROM reports WHERE id=?", (report_id,)).fetchone()
        if not rep:
            raise HTTPException(status_code=404, detail="Report not found.")
        db.execute("UPDATE reports SET status='resolved' WHERE id=?", (report_id,))
        # Audit log
        db.execute(
            "INSERT INTO admin_audit_logs(admin_id, admin_email, action, target, details, created_at) VALUES(?,?,?,?,?,?)",
            (admin["id"], admin["email"], "resolve_report", f"report:{report_id}", f"Report on post {rep['post_id']} resolved", utcnow()),
        )
    return {"status": "resolved"}


@app.get("/api/v1/admin/users")
def admin_list_users(search: str | None = None, admin=Depends(current_admin_user)):
    with connect() as db:
        if search:
            query = "SELECT id, email, display_name, role, status, created_at FROM users WHERE email LIKE ? OR display_name LIKE ? ORDER BY id DESC LIMIT 50"
            rows = db.execute(query, (f"%{search}%", f"%{search}%")).fetchall()
        else:
            rows = db.execute("SELECT id, email, display_name, role, status, created_at FROM users ORDER BY id DESC LIMIT 50").fetchall()
        return [dict(r) for r in rows]


@app.get("/api/v1/admin/providers")
def admin_list_providers(admin=Depends(current_admin_user)):
    with connect() as db:
        rows = db.execute(
            "SELECT * FROM providers ORDER BY status DESC, verified DESC, name ASC"
        ).fetchall()
        return [dict(r) for r in rows]


@app.post("/api/v1/admin/providers", status_code=201)
def admin_create_provider(item: ProviderCreateInput, admin=Depends(current_admin_user)):
    with connect() as db:
        cursor = db.execute(
            """INSERT INTO providers(name, category, location, phone, website, hours, verified, notes, status, created_at)
               VALUES(?, ?, ?, ?, ?, ?, 1, ?, 'active', ?)""",
            (
                item.name.strip(), item.category.strip(), item.location.strip(),
                item.phone.strip(), item.website.strip(), item.hours.strip(),
                item.notes.strip(), utcnow(),
            ),
        )
        provider_id = cursor.lastrowid
        row = db.execute("SELECT * FROM providers WHERE id=?", (provider_id,)).fetchone()
        db.execute(
            "INSERT INTO admin_audit_logs(admin_id, admin_email, action, target, details, created_at) VALUES(?,?,?,?,?,?)",
            (admin["id"], admin["email"], "create_staff", f"provider:{provider_id}", f"Added staff provider {item.name.strip()}", utcnow()),
        )
        return dict(row)


@app.put("/api/v1/admin/providers/{provider_id}")
def admin_update_provider(provider_id: int, item: ProviderCreateInput, admin=Depends(current_admin_user)):
    with connect() as db:
        row = db.execute("SELECT id, name FROM providers WHERE id=?", (provider_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Staff member not found.")
        db.execute(
            """UPDATE providers SET name=?, category=?, location=?, phone=?, website=?, hours=?, notes=? WHERE id=?""",
            (
                item.name.strip(), item.category.strip(), item.location.strip(),
                item.phone.strip(), item.website.strip(), item.hours.strip(),
                item.notes.strip(), provider_id,
            ),
        )
        updated = db.execute("SELECT * FROM providers WHERE id=?", (provider_id,)).fetchone()
        db.execute(
            "INSERT INTO admin_audit_logs(admin_id, admin_email, action, target, details, created_at) VALUES(?,?,?,?,?,?)",
            (admin["id"], admin["email"], "update_staff", f"provider:{provider_id}", f"Updated staff provider {item.name.strip()}", utcnow()),
        )
        return dict(updated)


@app.post("/api/v1/admin/providers/{provider_id}/status")
def admin_toggle_provider_status(provider_id: int, admin=Depends(current_admin_user)):
    with connect() as db:
        row = db.execute("SELECT id, name, status FROM providers WHERE id=?", (provider_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Staff member not found.")
        new_status = "inactive" if row["status"] == "active" else "active"
        db.execute("UPDATE providers SET status=? WHERE id=?", (new_status, provider_id))
        db.execute(
            "INSERT INTO admin_audit_logs(admin_id, admin_email, action, target, details, created_at) VALUES(?,?,?,?,?,?)",
            (admin["id"], admin["email"], f"staff_{new_status}", f"provider:{provider_id}", f"Set {row['name']} to {new_status}", utcnow()),
        )
        return {"status": new_status, "provider_id": provider_id}


@app.delete("/api/v1/admin/providers/{provider_id}")
def admin_delete_provider(provider_id: int, admin=Depends(current_admin_user)):
    with connect() as db:
        row = db.execute("SELECT id, name FROM providers WHERE id=?", (provider_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Staff member not found.")
        db.execute("DELETE FROM providers WHERE id=?", (provider_id,))
        db.execute(
            "INSERT INTO admin_audit_logs(admin_id, admin_email, action, target, details, created_at) VALUES(?,?,?,?,?,?)",
            (admin["id"], admin["email"], "delete_staff", f"provider:{provider_id}", f"Deleted staff provider {row['name']}", utcnow()),
        )
        return {"status": "deleted", "provider_id": provider_id}


@app.post("/api/v1/admin/users/{user_id}/status")
def admin_toggle_user_status(user_id: int, admin=Depends(current_admin_user)):
    with connect() as db:
        user_row = db.execute("SELECT id, email, status FROM users WHERE id=?", (user_id,)).fetchone()
        if not user_row:
            raise HTTPException(status_code=404, detail="User not found.")
        new_status = "suspended" if user_row["status"] == "active" else "active"
        db.execute("UPDATE users SET status=? WHERE id=?", (new_status, user_id))
        db.execute(
            "INSERT INTO admin_audit_logs(admin_id, admin_email, action, target, details, created_at) VALUES(?,?,?,?,?,?)",
            (admin["id"], admin["email"], f"user_{new_status}", f"user:{user_id}", f"Updated {user_row['email']} status to {new_status}", utcnow()),
        )
        return {"status": new_status, "user_id": user_id}


@app.get("/api/v1/admin/audit-logs")
def admin_audit_logs(admin=Depends(current_admin_user)):
    with connect() as db:
        rows = db.execute(
            "SELECT id, admin_email, action, target, details, created_at FROM admin_audit_logs ORDER BY created_at DESC LIMIT 50"
        ).fetchall()
        return [dict(r) for r in rows]


@app.get("/api/v1/admin/settings")
def admin_get_settings(admin=Depends(current_admin_user)):
    with connect() as db:
        rows = db.execute("SELECT key, value, updated_at FROM system_settings").fetchall()
        return {r["key"]: r["value"] for r in rows}




# ===================== CRAVING TRACKER =====================

@app.post("/api/v1/cravings", status_code=201)
def log_craving(body: CravingInput, user=Depends(current_user)):
    occurred = body.occurred_at or utcnow()
    with connect() as db:
        cur = db.execute(
            """INSERT INTO cravings(user_id,addiction_category,intensity,duration_mins,trigger,
               location_context,emotion,coping_strategy,outcome,notes,occurred_at,created_at)
               VALUES(?,?,?,?,?,?,?,?,?,?,?,?)""",
            (user["id"], body.addiction_category, body.intensity, body.duration_mins,
             body.trigger, body.location_context, body.emotion, body.coping_strategy,
             body.outcome, body.notes, occurred, utcnow()),
        )
        return {"id": cur.lastrowid, "status": "logged"}


@app.get("/api/v1/cravings")
def list_cravings(limit: int = 50, user=Depends(current_user)):
    with connect() as db:
        rows = db.execute(
            "SELECT * FROM cravings WHERE user_id=? ORDER BY occurred_at DESC LIMIT ?",
            (user["id"], limit)
        ).fetchall()
        return [dict(r) for r in rows]


@app.get("/api/v1/cravings/analytics")
def craving_analytics(user=Depends(current_user)):
    with connect() as db:
        rows = db.execute(
            "SELECT * FROM cravings WHERE user_id=? ORDER BY occurred_at DESC",
            (user["id"],)
        ).fetchall()
        events = [dict(r) for r in rows]

        if not events:
            return {"total": 0, "avg_intensity": 0, "top_triggers": [], "top_emotions": [],
                    "top_coping": [], "outcome_breakdown": {}, "by_hour": [], "by_day": [], "trend": []}

        from collections import Counter

        intensities = [e["intensity"] for e in events]
        triggers = Counter(e["trigger"] for e in events if e["trigger"])
        emotions = Counter(e["emotion"] for e in events if e["emotion"])
        coping = Counter(e["coping_strategy"] for e in events if e["coping_strategy"])
        outcomes = Counter(e["outcome"] for e in events if e["outcome"])

        # By hour of day
        hour_counts = Counter()
        day_counts = Counter()
        for e in events:
            try:
                dt = datetime.fromisoformat(e["occurred_at"].replace("Z", "+00:00"))
                hour_counts[dt.hour] += 1
                day_counts[dt.strftime("%A")] += 1
            except Exception:
                pass

        # Trend: last 30 days count per day
        from collections import defaultdict
        daily_trend = defaultdict(list)
        for e in events:
            try:
                dt = datetime.fromisoformat(e["occurred_at"].replace("Z", "+00:00"))
                day_key = dt.strftime("%Y-%m-%d")
                daily_trend[day_key].append(e["intensity"])
            except Exception:
                pass

        trend = [{"date": d, "count": len(vals), "avg_intensity": round(sum(vals)/len(vals), 1)}
                 for d, vals in sorted(daily_trend.items())[-30:]]

        return {
            "total": len(events),
            "avg_intensity": round(sum(intensities)/len(intensities), 1),
            "top_triggers": [{"trigger": k, "count": v} for k, v in triggers.most_common(8)],
            "top_emotions": [{"emotion": k, "count": v} for k, v in emotions.most_common(8)],
            "top_coping": [{"strategy": k, "count": v} for k, v in coping.most_common(5)],
            "outcome_breakdown": dict(outcomes),
            "by_hour": [{"hour": h, "count": hour_counts[h]} for h in range(24)],
            "by_day": [{"day": d, "count": day_counts[d]} for d in ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]],
            "trend": trend,
        }


@app.delete("/api/v1/cravings/{craving_id}", status_code=204)
def delete_craving(craving_id: int, user=Depends(current_user)):
    with connect() as db:
        row = db.execute("SELECT id FROM cravings WHERE id=? AND user_id=?", (craving_id, user["id"])).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Craving log not found.")
        db.execute("DELETE FROM cravings WHERE id=?", (craving_id,))
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ===================== RECOVERY PLANS =====================

@app.post("/api/v1/recovery/plans", status_code=201)
def create_recovery_plan(body: RecoveryPlanInput, user=Depends(current_user)):
    now = utcnow()
    with connect() as db:
        cur = db.execute(
            "INSERT INTO recovery_plans(user_id,title,goal,focus_area,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?)",
            (user["id"], body.title, body.goal, body.focus_area, "active", now, now),
        )
        plan_id = cur.lastrowid
        for step in body.steps:
            db.execute(
                "INSERT INTO recovery_plan_steps(plan_id,action,frequency,week_number,created_at) VALUES(?,?,?,?,?)",
                (plan_id, step.get("action",""), step.get("frequency","Daily"), step.get("week_number",1), now),
            )
        return {"id": plan_id, "status": "created"}


@app.get("/api/v1/recovery/plans")
def list_recovery_plans(user=Depends(current_user)):
    with connect() as db:
        plans = db.execute(
            "SELECT * FROM recovery_plans WHERE user_id=? ORDER BY created_at DESC",
            (user["id"],)
        ).fetchall()
        result = []
        for p in plans:
            pd = dict(p)
            steps = db.execute(
                "SELECT * FROM recovery_plan_steps WHERE plan_id=? ORDER BY week_number, id",
                (p["id"],)
            ).fetchall()
            pd["steps"] = [dict(s) for s in steps]
            result.append(pd)
        return result


@app.patch("/api/v1/recovery/plans/{plan_id}/steps/{step_id}")
def toggle_plan_step(plan_id: int, step_id: int, user=Depends(current_user)):
    with connect() as db:
        plan = db.execute("SELECT id FROM recovery_plans WHERE id=? AND user_id=?", (plan_id, user["id"])).fetchone()
        if not plan:
            raise HTTPException(status_code=404, detail="Plan not found.")
        step = db.execute("SELECT * FROM recovery_plan_steps WHERE id=? AND plan_id=?", (step_id, plan_id)).fetchone()
        if not step:
            raise HTTPException(status_code=404, detail="Step not found.")
        new_state = 0 if step["completed"] else 1
        completed_at = utcnow() if new_state else None
        db.execute("UPDATE recovery_plan_steps SET completed=?, completed_at=? WHERE id=?", (new_state, completed_at, step_id))
        db.execute("UPDATE recovery_plans SET updated_at=? WHERE id=?", (utcnow(), plan_id))
        return {"step_id": step_id, "completed": bool(new_state)}


@app.delete("/api/v1/recovery/plans/{plan_id}", status_code=204)
def delete_recovery_plan(plan_id: int, user=Depends(current_user)):
    with connect() as db:
        row = db.execute("SELECT id FROM recovery_plans WHERE id=? AND user_id=?", (plan_id, user["id"])).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Plan not found.")
        db.execute("DELETE FROM recovery_plans WHERE id=?", (plan_id,))
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ===================== SELF-ASSESSMENT =====================

@app.post("/api/v1/recovery/self-assessment", status_code=201)
def save_self_assessment(body: SelfAssessmentInput, user=Depends(current_user)):
    # Build an AI-like summary from the answers
    parts = []
    if body.q1_trigger_situations:
        parts.append(f"Trigger situations: {body.q1_trigger_situations}")
    if body.q2_emotional_states:
        parts.append(f"Emotional states: {body.q2_emotional_states}")
    if body.q3_physical_sensations:
        parts.append(f"Physical sensations: {body.q3_physical_sensations}")
    if body.q4_thoughts:
        parts.append(f"Thought patterns: {body.q4_thoughts}")
    if body.q5_support_people:
        parts.append(f"Support network: {body.q5_support_people}")
    if body.q6_motivations:
        parts.append(f"Core motivations: {body.q6_motivations}")
    summary = " | ".join(parts) if parts else "Self-assessment completed."

    with connect() as db:
        cur = db.execute(
            """INSERT INTO self_assessments(user_id,q1_trigger_situations,q2_emotional_states,
               q3_physical_sensations,q4_thoughts,q5_support_people,q6_motivations,summary,created_at)
               VALUES(?,?,?,?,?,?,?,?,?)""",
            (user["id"], body.q1_trigger_situations, body.q2_emotional_states,
             body.q3_physical_sensations, body.q4_thoughts, body.q5_support_people,
             body.q6_motivations, summary, utcnow()),
        )
        return {"id": cur.lastrowid, "summary": summary, "status": "saved"}


@app.get("/api/v1/recovery/self-assessment")
def get_self_assessments(user=Depends(current_user)):
    with connect() as db:
        rows = db.execute(
            "SELECT * FROM self_assessments WHERE user_id=? ORDER BY created_at DESC LIMIT 10",
            (user["id"],)
        ).fetchall()
        return [dict(r) for r in rows]


# ===================== WARNING SIGNS =====================

@app.post("/api/v1/recovery/warning-signs", status_code=201)
def add_warning_sign(body: WarningSIgnInput, user=Depends(current_user)):
    with connect() as db:
        cur = db.execute(
            "INSERT INTO warning_signs(user_id,sign_text,category,action_plan,active,created_at) VALUES(?,?,?,?,?,?)",
            (user["id"], body.sign_text, body.category, body.action_plan, 1, utcnow()),
        )
        return {"id": cur.lastrowid, "status": "saved"}


@app.get("/api/v1/recovery/warning-signs")
def list_warning_signs(user=Depends(current_user)):
    with connect() as db:
        rows = db.execute(
            "SELECT * FROM warning_signs WHERE user_id=? ORDER BY created_at DESC",
            (user["id"],)
        ).fetchall()
        return [dict(r) for r in rows]


@app.delete("/api/v1/recovery/warning-signs/{sign_id}", status_code=204)
def delete_warning_sign(sign_id: int, user=Depends(current_user)):
    with connect() as db:
        row = db.execute("SELECT id FROM warning_signs WHERE id=? AND user_id=?", (sign_id, user["id"])).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Warning sign not found.")
        db.execute("DELETE FROM warning_signs WHERE id=?", (sign_id,))
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ===================== FAMILY SUPPORT =====================

@app.get("/api/v1/family/resources")
def family_resources():
    """Public educational content for family members - no personal data."""
    return {
        "topics": [
            {
                "id": "understanding-addiction",
                "title": "Understanding Addiction",
                "summary": "Addiction is a complex brain disorder, not a moral failure. It changes brain structure and function in ways that make quitting extremely difficult without support.",
                "key_points": [
                    "Addiction involves compulsive use despite harmful consequences",
                    "The brain's reward system is physically altered",
                    "Genetics account for 40-60% of addiction vulnerability",
                    "Recovery is a long-term process with setbacks being common",
                    "Shame and blame make recovery harder, not easier"
                ],
                "read_time_mins": 5
            },
            {
                "id": "how-to-help",
                "title": "How to Help Without Enabling",
                "summary": "There is a critical difference between support and enabling. Enabling allows harmful behaviour to continue; support encourages recovery.",
                "key_points": [
                    "Enabling: covering up consequences, giving money for substances",
                    "Supporting: being present, maintaining boundaries, expressing love",
                    "Consistency is essential - mixed messages confuse and discourage",
                    "You cannot force recovery - it must come from within",
                    "Taking care of yourself makes you a more effective support"
                ],
                "read_time_mins": 7
            },
            {
                "id": "setting-boundaries",
                "title": "Setting Healthy Boundaries",
                "summary": "Boundaries are not punishments - they are agreements that protect both you and your loved one. Clear, consistent boundaries are a form of love.",
                "key_points": [
                    "Be specific: 'I will not give money that may be used for substances'",
                    "Communicate consequences and follow through consistently",
                    "Boundaries are about your behaviour, not controlling theirs",
                    "Review and adjust boundaries as the situation changes",
                    "Seek support yourself when holding boundaries feels overwhelming"
                ],
                "read_time_mins": 8
            },
            {
                "id": "communication",
                "title": "Communicating With a Loved One in Recovery",
                "summary": "How you speak matters enormously. Language that reduces shame and expresses hope is scientifically more effective at supporting recovery.",
                "key_points": [
                    "Use 'I' statements: 'I feel worried when...' not 'You always...'",
                    "Avoid shame language: 'addict', 'junkie', 'weak'",
                    "Choose calm moments - never attempt serious conversations during intoxication",
                    "Celebrate progress, no matter how small",
                    "Listen more than you speak"
                ],
                "read_time_mins": 6
            },
            {
                "id": "crisis-guidance",
                "title": "What to Do in a Crisis",
                "summary": "If your loved one is in immediate danger, act quickly and without judgment. Your calm response can save a life.",
                "key_points": [
                    "Call emergency services: Police (999) or Ambulance (994) if there is immediate physical danger",
                    "Do not leave an intoxicated person alone if unconscious",
                    "Contact Friendship Bench (+263 77 950 0000) or Parirenyatwa Annex (+263 242 701555) for mental health crisis support",
                    "Keep airways clear and place in recovery position if unresponsive",
                    "After a crisis: approach with compassion, not blame"
                ],
                "emergency_contacts": [
                    {"name": "Zimbabwe Emergency Police", "contact": "999", "region": "Zimbabwe"},
                    {"name": "Zimbabwe Emergency Ambulance", "contact": "994", "region": "Zimbabwe"},
                    {"name": "Friendship Bench Helpline & WhatsApp", "contact": "+263 77 950 0000", "region": "Zimbabwe (Nationwide)"},
                    {"name": "Parirenyatwa Mental Health Annex", "contact": "+263 242 701555", "region": "Harare, Zimbabwe"},
                    {"name": "Ingutsheni Central Hospital", "contact": "+263 292 230111", "region": "Bulawayo, Zimbabwe"},
                    {"name": "Musasa Project Toll-Free Crisis", "contact": "08080074", "region": "Zimbabwe"},
                    {"name": "Childline Zimbabwe Toll-Free", "contact": "116", "region": "Zimbabwe"}
                ],
                "read_time_mins": 5
            },
            {
                "id": "self-care-for-families",
                "title": "Taking Care of Yourself",
                "summary": "You cannot pour from an empty cup. Family members of people with addiction often experience trauma, burnout and mental health challenges. Your wellbeing matters.",
                "key_points": [
                    "Al-Anon and Nar-Anon offer peer support for families",
                    "Consider your own therapy or counselling",
                    "Identify activities that restore your energy and peace",
                    "Connect with others who understand your situation",
                    "Remember: their recovery is not your responsibility alone"
                ],
                "read_time_mins": 6
            },
            {
                "id": "relapse-response",
                "title": "When Your Loved One Relapses",
                "summary": "Relapse is not failure - it is a common part of the recovery journey. How families respond to relapse profoundly affects what happens next.",
                "key_points": [
                    "Relapse rates for addiction are similar to other chronic illnesses (40-60%)",
                    "Respond with compassion, not anger or despair",
                    "Revisit boundaries and consequences calmly",
                    "Encourage immediate reconnection with support resources",
                    "Avoid catastrophising - one relapse does not erase all progress"
                ],
                "read_time_mins": 7
            },
            {
                "id": "long-term-recovery",
                "title": "Supporting Long-Term Recovery",
                "summary": "Recovery is not a destination - it is an ongoing process. Your consistent, compassionate presence over the long term is one of the most powerful factors in sustained recovery.",
                "key_points": [
                    "Celebrate milestones: 30 days, 90 days, 1 year, 5 years",
                    "Maintain healthy family routines and structure",
                    "Watch for signs of relapse without obsessing",
                    "Support engagement with ongoing peer support",
                    "Build a shared vision of the future together"
                ],
                "read_time_mins": 6
            }
        ]
    }


@app.post("/api/v1/family/plan", status_code=201)
def save_family_plan(body: FamilyPlanInput, user=Depends(current_user)):
    now = utcnow()
    with connect() as db:
        # Check if plan exists for user
        existing = db.execute("SELECT id FROM family_plans WHERE user_id=?", (user["id"],)).fetchone()
        if existing:
            db.execute(
                """UPDATE family_plans SET focus_area=?,communication_plan=?,boundaries=?,
                   support_actions=?,crisis_plan=?,notes=?,updated_at=? WHERE user_id=?""",
                (body.focus_area, body.communication_plan, body.boundaries,
                 body.support_actions, body.crisis_plan, body.notes, now, user["id"]),
            )
            return {"id": existing["id"], "status": "updated"}
        else:
            cur = db.execute(
                """INSERT INTO family_plans(user_id,focus_area,communication_plan,boundaries,
                   support_actions,crisis_plan,notes,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)""",
                (user["id"], body.focus_area, body.communication_plan, body.boundaries,
                 body.support_actions, body.crisis_plan, body.notes, now, now),
            )
            return {"id": cur.lastrowid, "status": "created"}


@app.get("/api/v1/family/plan")
def get_family_plan(user=Depends(current_user)):
    with connect() as db:
        row = db.execute("SELECT * FROM family_plans WHERE user_id=?", (user["id"],)).fetchone()
        return dict(row) if row else {}


# ===================== WORKPLACE SUPPORT =====================

@app.get("/api/v1/workplace/resources")
def workplace_resources():
    """Anonymized workplace addiction support resources - no individual tracking."""
    return {
        "disclaimer": "All workplace resources are confidential and voluntary. No individual usage data is tracked or reported to employers.",
        "modules": [
            {
                "id": "understanding-workplace-addiction",
                "title": "Understanding Addiction in the Workplace",
                "audience": "All Employees",
                "summary": "Addiction affects 1 in 10 adults. In the workplace, it manifests as absenteeism, reduced productivity, accidents and interpersonal conflicts. Recognition and early support save lives and livelihoods.",
                "content_points": [
                    "Substance use disorders cost employers over $81 billion annually in lost productivity",
                    "Early identification and support dramatically improve outcomes",
                    "Stigma is the single biggest barrier to employees seeking help",
                    "Confidential Employee Assistance Programmes (EAPs) exist for a reason - use them",
                    "Recovery-supportive workplaces have better retention and morale"
                ],
                "audience_tag": "general"
            },
            {
                "id": "manager-training",
                "title": "Manager Training: Supporting Employees in Recovery",
                "audience": "Managers & HR",
                "summary": "Managers play a critical role. How they respond to signs of addiction determines whether an employee gets help or gets fired. Compassion and clear expectations are not mutually exclusive.",
                "content_points": [
                    "Recognize performance-related signs: missed deadlines, inconsistent quality, frequent absences",
                    "Do NOT diagnose or accuse - refer to HR or EAP",
                    "Document performance issues factually and without moral judgment",
                    "Reasonable accommodation supports recovery while maintaining standards",
                    "Celebrate returning employees - reduce stigma actively"
                ],
                "audience_tag": "management"
            },
            {
                "id": "stress-and-addiction",
                "title": "Workplace Stress and Addiction",
                "audience": "All Employees",
                "summary": "Workplace stress is one of the most common triggers for substance use and relapse. Building stress resilience is a core recovery and prevention skill.",
                "content_points": [
                    "Identify your workplace stress triggers and patterns",
                    "Healthy stress management: exercise, sleep, social connection, mindfulness",
                    "Set realistic expectations and communicate workload limits",
                    "Take lunch breaks - they measurably reduce afternoon stress",
                    "Know your company's mental health benefits and use them"
                ],
                "audience_tag": "general"
            },
            {
                "id": "eap-resources",
                "title": "Employee Assistance Programmes (EAPs)",
                "audience": "All Employees",
                "summary": "EAPs provide free, confidential counselling and referral services. They are one of the most underused workplace benefits - and one of the most valuable.",
                "content_points": [
                    "EAP sessions are strictly confidential - your employer does not know you attended",
                    "Typically covers 3-8 free counselling sessions per issue",
                    "Services often include: addiction support, mental health, legal, financial advice",
                    "Available to employees AND often family members",
                    "Contact your HR department to access your EAP details"
                ],
                "audience_tag": "general"
            },
            {
                "id": "return-to-work",
                "title": "Return to Work After Treatment",
                "audience": "Employees & Managers",
                "summary": "Returning to work after addiction treatment requires planning, support and clear agreements. Done well, it supports long-term recovery and benefits the organisation.",
                "content_points": [
                    "Create a written return-to-work agreement if appropriate",
                    "Identify and mitigate workplace triggers where possible",
                    "Connect with EAP or external support during the transition",
                    "Regular check-ins with a supportive manager or mentor",
                    "Recovery-supportive workplaces see 65% better retention outcomes"
                ],
                "audience_tag": "both"
            },
            {
                "id": "recovery-culture",
                "title": "Building a Recovery-Supportive Workplace Culture",
                "audience": "Leadership & HR",
                "summary": "Organisations that actively reduce stigma, provide support and model healthy behaviour see measurably better outcomes. Culture is built by what leaders do, not what policies say.",
                "content_points": [
                    "Zero-tolerance policies alone do not reduce substance use - support does",
                    "Visibly champion mental health days and EAP usage from leadership",
                    "Train all managers in mental health first aid",
                    "Review social events - not all team bonding needs to involve alcohol",
                    "Measure culture: include addiction stigma in employee surveys"
                ],
                "audience_tag": "leadership"
            }
        ],
        "referral_resources": [
            {"name": "Zimbabwe Ministry of Health Mental Health Directorate", "contact": "+263 242 798537", "region": "Harare, Zimbabwe"},
            {"name": "Friendship Bench Workplace Mental Health", "contact": "+263 77 950 0000", "region": "Zimbabwe"},
            {"name": "Zimbabwe National Council for Mental Health", "contact": "+263 242 747447", "region": "Harare, Zimbabwe"},
            {"name": "Parirenyatwa Occupational & Mental Health Department", "contact": "+263 242 701555", "region": "Harare, Zimbabwe"},
            {"name": "Ingutsheni Hospital Workplace Support Unit", "contact": "+263 292 230111", "region": "Bulawayo, Zimbabwe"}
        ]
    }


# ===================== USER ANALYTICS DASHBOARD =====================

@app.get("/api/v1/analytics/dashboard")
def analytics_dashboard(user=Depends(current_user)):
    with connect() as db:
        uid = user["id"]

        # Mood trend - last 30 check-ins
        checkins = db.execute(
            "SELECT mood, craving, stress, sleep, created_at FROM checkins WHERE user_id=? ORDER BY created_at DESC LIMIT 30",
            (uid,)
        ).fetchall()

        # Habit streak summary
        habits = db.execute(
            "SELECT title, streak, last_completed FROM habits WHERE user_id=?", (uid,)
        ).fetchall()

        # Goal completion
        goals = db.execute(
            "SELECT COUNT(*) as total, SUM(completed) as done FROM goals WHERE user_id=?", (uid,)
        ).fetchone()

        # Journal entries count
        journal_count = db.execute(
            "SELECT COUNT(*) FROM journals WHERE user_id=?", (uid,)
        ).fetchone()[0]

        # Craving trend
        craving_events = db.execute(
            "SELECT intensity, trigger, occurred_at FROM cravings WHERE user_id=? ORDER BY occurred_at DESC LIMIT 30",
            (uid,)
        ).fetchall()

        # Setback count
        setback_count = db.execute(
            "SELECT COUNT(*) FROM setbacks WHERE user_id=?", (uid,)
        ).fetchone()[0]

        # Recovery plan progress
        plans = db.execute(
            "SELECT rp.title, COUNT(rps.id) as total_steps, SUM(rps.completed) as done_steps "
            "FROM recovery_plans rp LEFT JOIN recovery_plan_steps rps ON rps.plan_id=rp.id "
            "WHERE rp.user_id=? AND rp.status='active' GROUP BY rp.id",
            (uid,)
        ).fetchall()

        # Community engagement
        post_count = db.execute("SELECT COUNT(*) FROM posts WHERE user_id=?", (uid,)).fetchone()[0]

        return {
            "checkin_trend": [{"mood": r["mood"], "craving": r["craving"], "stress": r["stress"],
                               "sleep": r["sleep"], "date": r["created_at"]} for r in checkins],
            "habits": [{"title": r["title"], "streak": r["streak"], "last_completed": r["last_completed"]} for r in habits],
            "goals": {"total": goals["total"] or 0, "completed": int(goals["done"] or 0)},
            "journal_count": journal_count,
            "craving_summary": {
                "total": len(craving_events),
                "avg_intensity": round(sum(r["intensity"] for r in craving_events) / len(craving_events), 1) if craving_events else 0,
                "recent": [{"intensity": r["intensity"], "trigger": r["trigger"], "date": r["occurred_at"]} for r in craving_events[:7]]
            },
            "setback_count": setback_count,
            "recovery_plans": [{"title": p["title"], "total_steps": p["total_steps"] or 0,
                                 "done_steps": int(p["done_steps"] or 0)} for p in plans],
            "community_posts": post_count,
        }


# ===================== PROVIDER SEARCH =====================

@app.get("/api/v1/providers/search")
def search_providers(q: str = "", category: str = "", location: str = ""):
    with connect() as db:
        query = "SELECT * FROM providers WHERE status='active'"
        params = []
        if q:
            query += " AND (name LIKE ? OR notes LIKE ?)"
            params.extend([f"%{q}%", f"%{q}%"])
        if category:
            query += " AND category LIKE ?"
            params.append(f"%{category}%")
        if location:
            query += " AND location LIKE ?"
            params.append(f"%{location}%")
        query += " ORDER BY verified DESC, name ASC"
        rows = db.execute(query, params).fetchall()
        return [dict(r) for r in rows]


# ===================== PRIVACY EXPORT & DELETION =====================

@app.get("/api/v1/privacy/export")
def export_data(user=Depends(current_user)):
    with connect() as db:
        result = {}
        for table, columns in {
            "checkins": "id,mood,craving,stress,sleep,triggers,note,created_at",
            "journals": "id,title,body,tags,mood,created_at,updated_at",
            "goals": "id,title,category,completed,created_at,completed_at",
            "contacts": "id,name,relation,phone,consent,created_at",
            "setbacks": "id,occurred_at,trigger,feeling,learning,created_at",
            "habits": "id,title,category,streak,last_completed,created_at",
            "ai_messages": "id,role,content,mode,created_at",
        }.items():
            result[table] = [dict(row) for row in db.execute(
                f"SELECT {columns} FROM {table} WHERE user_id=? ORDER BY id", (user["id"],)
            )]
        profile = db.execute(
            "SELECT * FROM recovery_profiles WHERE user_id=?",
            (user["id"],),
        ).fetchone()
        result["recovery_profile"] = None if profile is None else {
            "categories": profile["categories"].split(",") if profile["categories"] else [],
            "recovery_goal": profile["recovery_goal"],
            "triggers": profile["triggers"].split(",") if profile["triggers"] else [],
            "recovery_start": profile["recovery_start"],
            "daily_cost": profile["daily_cost"],
            "daily_hours": profile["daily_hours"],
            "currency": profile["currency"],
            "why_reclaim": profile["why_reclaim"],
            "emergency_note": profile["emergency_note"],
            "updated_at": profile["updated_at"],
        }
        result["community_posts"] = [dict(row) for row in db.execute(
            "SELECT id,body,category,created_at FROM posts WHERE user_id=? ORDER BY id", (user["id"],)
        )]
        result["profile"] = {"email": user["email"], "display_name": user["display_name"]}
        return result


@app.delete("/api/v1/privacy/account", status_code=204)
def delete_account(user=Depends(current_user)):
    with connect() as db:
        db.execute("DELETE FROM users WHERE id=?", (user["id"],))
    return Response(status_code=status.HTTP_204_NO_CONTENT)

# ===================== 1-ON-1 COUNSELLING APPOINTMENTS =====================

@app.get("/api/v1/appointments")
def list_appointments(user=Depends(current_user)):
    with connect() as db:
        rows = db.execute(
            "SELECT * FROM appointments WHERE user_id=? ORDER BY scheduled_date ASC, scheduled_time ASC",
            (user["id"],),
        ).fetchall()
        return [dict(r) for r in rows]


@app.post("/api/v1/appointments", status_code=201)
def create_appointment(item: AppointmentCreateInput, user=Depends(current_user)):
    room_code = secrets.token_hex(4).upper()
    plat = item.platform.strip().lower()
    if plat == "google_meet":
        meeting_url = "https://meet.google.com/new"
    elif plat == "zoom":
        meeting_url = f"https://zoom.us/j/{int(secrets.randbelow(899999999) + 100000000)}"
    else:
        plat = "reclaim_video"
        meeting_url = f"https://meet.jit.si/RECLAIM-Session-{room_code}"

    with connect() as db:
        cursor = db.execute(
            """INSERT INTO appointments(
                   user_id, provider_id, provider_name, provider_category,
                   scheduled_date, scheduled_time, platform, meeting_url,
                   room_code, topic, notes, status, created_at
               ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)""",
            (
                user["id"],
                item.provider_id,
                item.provider_name.strip(),
                item.provider_category.strip(),
                item.scheduled_date.strip(),
                item.scheduled_time.strip(),
                plat,
                meeting_url,
                room_code,
                item.topic.strip(),
                item.notes.strip(),
                "confirmed",
                utcnow(),
            ),
        )
        row = db.execute("SELECT * FROM appointments WHERE id=?", (cursor.lastrowid,)).fetchone()
        return dict(row)


@app.patch("/api/v1/appointments/{appointment_id}")
def update_appointment_status(appointment_id: int, item: AppointmentUpdateInput, user=Depends(current_user)):
    allowed = {"confirmed", "completed", "cancelled"}
    st = item.status.strip().lower()
    if st not in allowed:
        raise HTTPException(status_code=400, detail="Invalid appointment status.")
    with connect() as db:
        cursor = db.execute(
            "UPDATE appointments SET status=? WHERE id=? AND user_id=?",
            (st, appointment_id, user["id"]),
        )
        if not cursor.rowcount:
            raise HTTPException(status_code=404, detail="Appointment not found.")
        row = db.execute("SELECT * FROM appointments WHERE id=?", (appointment_id,)).fetchone()
        return dict(row)
