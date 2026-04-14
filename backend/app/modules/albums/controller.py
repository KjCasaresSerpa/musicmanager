from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.modules.albums.service import AlbumService
from app.modules.albums.schemas import AlbumCreate, AlbumUpdate, AlbumFilters
from app.dependencies.auth import get_current_user, require_admin

router = APIRouter(prefix="/albums", tags=["albums"])


@router.get("/", status_code=status.HTTP_200_OK)
async def list_albums(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    artist_id: str | None = Query(None),
    genre: str | None = Query(None),
    release_year: int | None = Query(None),
    _=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Lista álbumes con filtros opcionales."""
    filters = AlbumFilters(
        page=page, limit=limit, search=search,
        artist_id=artist_id, genre=genre, release_year=release_year,
    )
    result = await AlbumService(db).get_all(filters)
    return {
        "message": "Álbumes obtenidos exitosamente",
        "data": result["data"],
        "meta": result["meta"]
    }


@router.get("/{album_id}", status_code=status.HTTP_200_OK)
async def get_album(
    album_id: str,
    _=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Obtiene álbum por ID."""
    album = await AlbumService(db).get_by_id(album_id)
    return {
        "message": "Álbum obtenido exitosamente",
        "data": album
    }


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_album(
    payload: AlbumCreate,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Crea nuevo álbum. Solo admin."""
    album = await AlbumService(db).create(payload)
    return {
        "message": "Álbum creado exitosamente",
        "data": album
    }


@router.patch("/{album_id}", status_code=status.HTTP_200_OK)
async def update_album(
    album_id: str,
    payload: AlbumUpdate,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Actualiza álbum. Solo admin."""
    album = await AlbumService(db).update(album_id, payload)
    return {
        "message": "Álbum actualizado exitosamente",
        "data": album
    }


@router.delete("/{album_id}", status_code=status.HTTP_200_OK)
async def delete_album(
    album_id: str,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Elimina álbum. Solo admin."""
    await AlbumService(db).delete(album_id)
    return {
        "message": "Álbum eliminado exitosamente"
    }
