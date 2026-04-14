from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, Request, HTTPException, Response
from fastapi.responses import StreamingResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import secrets
import io
import csv
from pydantic import BaseModel, ConfigDict
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from bson import ObjectId

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# JWT Config
JWT_ALGORITHM = "HS256"

def get_jwt_secret():
    return os.environ["JWT_SECRET"]

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=24),
        "type": "access"
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

# Questions
QUESTIONS = [
    "¿Cuál ha sido ese momento 'eureka' donde un dato les salvó la vida o transformó por completo su semana?",
    "Queremos saber ¿cómo pasaron del caos a la claridad gracias a la data? ¡Cuenten su historia aquí abajo!",
    "¿Quién tiene una historia de cómo la data les quitó un peso de encima o mejoró su flujo de trabajo radicalmente? No importa si es un cambio pequeño o una automatización gigante. ¡Cuéntenos esos casos de éxito!",
    "¡Atención, equipo! Queremos aprender del poder de nuestras herramientas. ¿Cómo pasaste de 'no tengo idea' a 'todo bajo control' usando nuestras métricas/data de referencia?"
]

# Models
class ResponseCreate(BaseModel):
    name: str
    department: str
    answer: str
    question_text: str

class LoginRequest(BaseModel):
    email: str
    password: str

# Auth helper
async def get_current_admin(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user["_id"] = str(user["_id"])
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Public endpoints
@api_router.get("/questions/random")
async def get_random_question():
    question = secrets.choice(QUESTIONS)
    return {"question": question}

@api_router.post("/responses")
async def create_response(data: ResponseCreate):
    doc = {
        "name": data.name,
        "department": data.department,
        "answer": data.answer,
        "question_text": data.question_text,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    result = await db.responses.insert_one(doc)
    return {"success": True, "id": str(result.inserted_id)}

# Auth endpoints
@api_router.post("/auth/login")
async def login(data: LoginRequest, response: Response):
    email = data.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Credenciales inválidas")

    user_id = str(user["_id"])
    access_token = create_access_token(user_id, email)

    response.set_cookie(
        key="access_token", value=access_token,
        httponly=True, secure=False, samesite="lax",
        max_age=86400, path="/"
    )
    return {
        "id": user_id,
        "email": user["email"],
        "name": user.get("name", "Admin"),
        "role": user.get("role", "admin"),
    }

@api_router.get("/auth/me")
async def get_me(request: Request):
    user = await get_current_admin(request)
    return {"id": user["_id"], "email": user["email"], "name": user.get("name", "Admin"), "role": user.get("role", "admin")}

@api_router.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"success": True}

# Admin endpoints
@api_router.get("/admin/responses")
async def get_responses(request: Request):
    await get_current_admin(request)
    cursor = db.responses.find({}).sort("created_at", -1)
    results = await cursor.to_list(10000)
    responses = []
    for r in results:
        responses.append({
            "id": str(r["_id"]),
            "name": r.get("name", ""),
            "department": r.get("department", ""),
            "answer": r.get("answer", ""),
            "question_text": r.get("question_text", ""),
            "created_at": r.get("created_at", ""),
        })
    return {"responses": responses}

@api_router.get("/admin/export/csv")
async def export_csv(request: Request):
    await get_current_admin(request)
    responses = await db.responses.find({}, {"_id": 0}).sort("created_at", -1).to_list(10000)

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Nombre", "Departamento", "Pregunta", "Respuesta", "Fecha"])
    for r in responses:
        writer.writerow([r.get("name", ""), r.get("department", ""), r.get("question_text", ""), r.get("answer", ""), r.get("created_at", "")])

    output.seek(0)
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8-sig")),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=respuestas_encuesta.csv"}
    )

@api_router.get("/admin/export/excel")
async def export_excel(request: Request):
    await get_current_admin(request)
    responses = await db.responses.find({}, {"_id": 0}).sort("created_at", -1).to_list(10000)

    import openpyxl
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Respuestas"
    ws.append(["Nombre", "Departamento", "Pregunta", "Respuesta", "Fecha"])
    for r in responses:
        ws.append([r.get("name", ""), r.get("department", ""), r.get("question_text", ""), r.get("answer", ""), r.get("created_at", "")])

    output = io.BytesIO()
    wb.save(output)
    output.seek(0)
    return StreamingResponse(
        output,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=respuestas_encuesta.xlsx"}
    )

@api_router.get("/admin/stats")
async def get_stats(request: Request):
    await get_current_admin(request)
    total = await db.responses.count_documents({})
    departments = await db.responses.distinct("department")
    return {"total_responses": total, "departments": departments, "total_departments": len(departments)}

# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("FRONTEND_URL", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Startup: seed admin
@app.on_event("startup")
async def startup():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@omnicom.com").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        hashed = hash_password(admin_password)
        await db.users.insert_one({
            "email": admin_email,
            "password_hash": hashed,
            "name": "Admin",
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        logger.info(f"Admin user seeded: {admin_email}")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}}
        )
        logger.info(f"Admin password updated: {admin_email}")

    await db.users.create_index("email", unique=True)
    await db.responses.create_index("created_at")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
