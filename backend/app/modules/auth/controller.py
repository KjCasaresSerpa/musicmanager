from fastapi import APIRouter, Depends, status
from fastapi.responses import JSONResponse
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.modules.auth.service import AuthService
from app.modules.auth.schemas import LoginRequest, RegisterRequest, TokenResponse

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(payload: RegisterRequest, db: AsyncSession = Depends(get_db)):
    """Registra un nuevo usuario y retorna tokens JWT."""
    tokens = await AuthService(db).register(payload)
    return {
        "message": "Usuario registrado exitosamente",
        "data": tokens
    }


@router.post("/login", status_code=status.HTTP_200_OK)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)):
    """Autentica usuario y retorna par de tokens JWT."""
    tokens = await AuthService(db).login(payload)
    return {
        "message": "Inicio de sesión exitoso",
        "data": tokens
    }
