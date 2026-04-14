from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.modules.users.service import UserService
from app.modules.users.schemas import UserPublic, UserUpdate
from app.dependencies.auth import get_current_user, require_admin

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", status_code=status.HTTP_200_OK)
async def get_me(current_user=Depends(get_current_user)):
    """Retorna el perfil del usuario autenticado."""
    return {
        "message": "Perfil obtenido exitosamente",
        "data": current_user
    }


@router.patch("/me", status_code=status.HTTP_200_OK)
async def update_me(
    payload: UserUpdate,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Actualiza datos del perfil del usuario autenticado."""
    user = await UserService(db).update(current_user.id, payload)
    return {
        "message": "Perfil actualizado exitosamente",
        "data": user
    }


@router.get("/dashboard/stats", status_code=status.HTTP_200_OK)
async def get_dashboard_stats(
    _=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Estadísticas globales del dashboard."""
    result = await UserService(db).get_dashboard_stats()
    return {
        "message": "Estadísticas obtenidas exitosamente",
        "data": result
    }


@router.get("/", status_code=status.HTTP_200_OK)
async def list_users(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Lista todos los usuarios. Solo admin."""
    result = await UserService(db).get_all(page=page, limit=limit, search=search)
    return {
        "message": "Usuarios obtenidos exitosamente",
        "data": result["data"],
        "meta": result["meta"]
    }


@router.get("/{user_id}", status_code=status.HTTP_200_OK)
async def get_user(
    user_id: str,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Obtiene usuario por ID. Solo admin."""
    user = await UserService(db).get_by_id(user_id)
    return {
        "message": "Usuario obtenido exitosamente",
        "data": user
    }


@router.patch("/{user_id}", status_code=status.HTTP_200_OK)
async def update_user(
    user_id: str,
    payload: UserUpdate,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Actualiza usuario por ID. Solo admin."""
    user = await UserService(db).update(user_id, payload)
    return {
        "message": "Usuario actualizado exitosamente",
        "data": user
    }


@router.delete("/{user_id}", status_code=status.HTTP_200_OK)
async def delete_user(
    user_id: str,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Elimina usuario por ID. Solo admin."""
    await UserService(db).delete(user_id)
    return {
        "message": "Usuario eliminado exitosamente"
    }
