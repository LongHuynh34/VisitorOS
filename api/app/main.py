# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.openapi.utils import get_openapi
import os

app = FastAPI(
    title="VisitorOS API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS (explicit origins since allow_credentials=True)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static for QR codes
os.makedirs("static/qrcodes", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

# Routers
from .routers import health, auth, invite, admin  # <-- include admin
app.include_router(health.router, prefix="/api")
app.include_router(auth.router,   prefix="/api")
app.include_router(invite.router, prefix="/api")
app.include_router(admin.router,  prefix="/api")   # <-- wire up /api/admin/*

# Swagger bearer
def custom_openapi():
    if app.openapi_schema:
        return app.openapi_schema
    schema = get_openapi(
        title=app.title,
        version=app.version,
        description="API for VisitorOS",
        routes=app.routes,
    )
    schema.setdefault("components", {}).setdefault("securitySchemes", {})["BearerAuth"] = {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT",
    }
    for path in schema.get("paths", {}).values():
        for method in path.values():
            method.setdefault("security", [{"BearerAuth": []}])
    app.openapi_schema = schema
    return app.openapi_schema

app.openapi = custom_openapi

@app.get("/")
def root():
    return {"ok": True}
