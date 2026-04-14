from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.modules.artists.service import ArtistService
from app.modules.artists.schemas import ArtistCreate, ArtistUpdate, ArtistPublic, ArtistFilters
from app.dependencies.auth import get_current_user, require_admin

router = APIRouter(prefix="/artists", tags=["artists"])


@router.get("/", status_code=status.HTTP_200_OK)
async def list_artists(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    genre: str | None = Query(None),
    country: str | None = Query(None),
    _=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Lista artistas con filtros opcionales."""
    filters = ArtistFilters(
        page=page, limit=limit, search=search, genre=genre, country=country
    )
    result = await ArtistService(db).get_all(filters)
    return {
        "message": "Artistas obtenidos exitosamente",
        "data": result["data"],
        "meta": result["meta"]
    }


@router.get("/{artist_id}", status_code=status.HTTP_200_OK)
async def get_artist(
    artist_id: str,
    _=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Obtiene artista por ID."""
    artist = await ArtistService(db).get_by_id(artist_id)
    return {
        "message": "Artista obtenido exitosamente",
        "data": artist
    }


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_artist(
    payload: ArtistCreate,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Crea nuevo artista. Solo admin."""
    artist = await ArtistService(db).create(payload)
    return {
        "message": "Artista creado exitosamente",
        "data": artist
    }


@router.patch("/{artist_id}", status_code=status.HTTP_200_OK)
async def update_artist(
    artist_id: str,
    payload: ArtistUpdate,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Actualiza artista. Solo admin."""
    artist = await ArtistService(db).update(artist_id, payload)
    return {
        "message": "Artista actualizado exitosamente",
        "data": artist
    }


@router.delete("/{artist_id}", status_code=status.HTTP_200_OK)
async def delete_artist(
    artist_id: str,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Elimina artista. Solo admin."""
    await ArtistService(db).delete(artist_id)
    return {
        "message": "Artista eliminado exitosamente"
    }
