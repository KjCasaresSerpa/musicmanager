from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.users.repository import UserRepository
from app.modules.users.model import User
from app.modules.auth.schemas import LoginRequest, RegisterRequest, TokenResponse
from app.core.security import hash_password, verify_password, create_token_pair
from app.common.exceptions.http_exceptions import UnauthorizedException, ConflictException


class AuthService:
    def __init__(self, db: AsyncSession):
        self.repo = UserRepository(db)

    async def login(self, payload: LoginRequest) -> TokenResponse:
        user = await self.repo.find_by_email(payload.email)
        if not user or not verify_password(payload.password, user.hashed_password):
            raise UnauthorizedException("Credenciales inválidas")
        if not user.is_active:
            raise UnauthorizedException("Cuenta desactivada")
        tokens = create_token_pair(user_id=user.id, roles=[user.role])
        return TokenResponse(**tokens)

    async def register(self, payload: RegisterRequest) -> TokenResponse:
        existing = await self.repo.find_by_email(payload.email)
        if existing:
            raise ConflictException("El email ya está registrado")
        user = User(
            email=payload.email,
            full_name=payload.full_name,
            hashed_password=hash_password(payload.password),
        )
        await self.repo.create(user)
        tokens = create_token_pair(user_id=user.id, roles=[user.role])
        return TokenResponse(**tokens)
    