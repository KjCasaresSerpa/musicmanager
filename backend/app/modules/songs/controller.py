from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.modules.songs.service import SongService
from app.modules.songs.schemas import SongCreate, SongUpdate, SongFilters
from app.dependencies.auth import get_current_user, require_admin

router = APIRouter(prefix="/songs", tags=["songs"])


@router.get("/stats", status_code=status.HTTP_200_OK)
async def get_stats(
    _=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Estadísticas de canciones: total, plays, explícitas."""
    result = await SongService(db).get_stats()
    return {
        "message": "Estadísticas obtenidas exitosamente",
        "data": result
    }


@router.get("/", status_code=status.HTTP_200_OK)
async def list_songs(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    genre: str | None = Query(None),
    artist_id: str | None = Query(None),
    album_id: str | None = Query(None),
    is_explicit: bool | None = Query(None),
    _=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Lista canciones con filtros y paginación."""
    filters = SongFilters(
        page=page, limit=limit, search=search, genre=genre,
        artist_id=artist_id, album_id=album_id, is_explicit=is_explicit,
    )
    result = await SongService(db).get_all(filters)
    return {
        "message": "Canciones obtenidas exitosamente",
        "data": result["data"],
        "meta": result["meta"]
    }


@router.get("/{song_id}", status_code=status.HTTP_200_OK)
async def get_song(
    song_id: str,
    _=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Obtiene canción por ID."""
    song = await SongService(db).get_by_id(song_id)
    return {
        "message": "Canción obtenida exitosamente",
        "data": song
    }


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_song(
    payload: SongCreate,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Crea nueva canción. Solo admin."""
    song = await SongService(db).create(payload)
    return {
        "message": "Canción creada exitosamente",
        "data": song
    }


@router.patch("/{song_id}", status_code=status.HTTP_200_OK)
async def update_song(
    song_id: str,
    payload: SongUpdate,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Actualiza canción. Solo admin."""
    song = await SongService(db).update(song_id, payload)
    return {
        "message": "Canción actualizada exitosamente",
        "data": song
    }


@router.delete("/{song_id}", status_code=status.HTTP_200_OK)
async def delete_song(
    song_id: str,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    """Elimina canción. Solo admin."""
    await SongService(db).delete(song_id)
    return {
        "message": "Canción eliminada exitosamente"
    }

@router.get("/mood/{mood}", status_code=status.HTTP_200_OK)
async def get_by_mood(
    mood: str,
    _=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Retorna canciones, artistas y álbumes según el mood."""
    result = await SongService(db).get_by_mood(mood)
    return {
        "message": "Recomendaciones obtenidas exitosamente",
        "data": result
    }

@router.post("/{song_id}/play", status_code=status.HTTP_200_OK)
async def play_song(
    song_id: str,
    _=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Registra una reproducción de la canción."""
    result = await SongService(db).play(song_id)
    return {
        "message": "Reproducción registrada exitosamente",
        "data": result
    }
