"""Entry point. Start the backend with:

    py -m uvicorn main:app --reload

Then open http://127.0.0.1:8000/app/ for the website
and http://127.0.0.1:8000/docs to test every route.
"""
import os
from dotenv import load_dotenv
load_dotenv()  # must run before auth_service reads SECRET_KEY

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from auth_router import router as auth_router
from reservation_router import router as reservation_router
from admin_router import router as admin_router

app = FastAPI(title="Restaurant Reservation")

# Lets the website talk to the API even when the page is opened from another
# address (VS Code Live Server, a double-clicked file, ...). Tokens are sent in
# the Authorization header, so no cookies are involved.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def no_cache_for_site(request, call_next):
    """The website files must never be served from the browser cache,
    otherwise changes (name, menu...) do not show up after an edit."""
    response = await call_next(request)
    if request.url.path.startswith("/app"):
        response.headers["Cache-Control"] = "no-store"
    return response


app.include_router(auth_router)
app.include_router(reservation_router)
app.include_router(admin_router)


@app.get("/")
def home():
    return {"message": "Restaurant reservation API is running"}


@app.get("/health")
def health():
    """Shows if the server is configured, without revealing any secret."""
    from sqlalchemy import text
    from database import DB_ERROR, engine
    info = {"database_url_set": bool(os.getenv("DATABASE_URL")),
            "secret_key_set": bool(os.getenv("SECRET_KEY")),
            "database": "error: " + DB_ERROR if DB_ERROR else "unknown"}
    if not DB_ERROR:
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            info["database"] = "ok"
        except Exception as exc:
            info["database"] = "cannot connect: " + type(exc).__name__
    return info


# The website: put index.html in a folder called "static" next to this file.
STATIC_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
if os.path.isdir(STATIC_DIR):
    app.mount("/app", StaticFiles(directory=STATIC_DIR, html=True), name="app")
