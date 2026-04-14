from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.security import decode_token
from app.common.exceptions.http_exceptions import UnauthorizedException, ForbiddenException

bearer_scheme = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
):
    try:
        payload = decode_token(credentials.credentials)
        user_id: str = payload.get("sub")
        if not user_id:
            raise UnauthorizedException()
    except ValueError:
        raise UnauthorizedException("Token inválido o expirado")

    from app.modules.users.repository import UserRepository
    repo = UserRepository(db)
    user = await repo.find_by_id(user_id)
    if not user:
        raise UnauthorizedException("Usuario no encontrado")
    return user


def require_roles(*roles: str):
    async def role_checker(current_user=Depends(get_current_user)):
        if current_user.role not in roles:
            raise ForbiddenException(
                f"Se requiere uno de los roles: {', '.join(roles)}"
            )
        return current_user
    return role_checker


require_admin = require_roles("admin")
