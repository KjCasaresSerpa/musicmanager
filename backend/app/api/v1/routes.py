from fastapi import APIRouter
from app.modules.auth.controller import router as auth_router
from app.modules.users.controller import router as users_router
from app.modules.artists.controller import router as artists_router
from app.modules.albums.controller import router as albums_router
from app.modules.songs.controller import router as songs_router

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth_router)
api_router.include_router(users_router)
api_router.include_router(artists_router)
api_router.include_router(albums_router)
api_router.include_router(songs_router)
