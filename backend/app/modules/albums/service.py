from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.albums.repository import AlbumRepository
from app.modules.albums.model import Album
from app.modules.albums.schemas import AlbumCreate, AlbumUpdate, AlbumFilters
from app.modules.artists.repository import ArtistRepository
from app.common.exceptions.http_exceptions import NotFoundException
from app.common.utils.response import paginate


class AlbumService:
    def __init__(self, db: AsyncSession):
        self.repo = AlbumRepository(db)
        self.artist_repo = ArtistRepository(db)

    async def get_all(self, filters: AlbumFilters) -> dict:
        items, total = await self.repo.find_all(
            page=filters.page,
            limit=filters.limit,
            search=filters.search,
            artist_id=filters.artist_id,
            genre=filters.genre,
            release_year=filters.release_year,
        )
        return paginate(items, total, filters.page, filters.limit)

    async def get_by_id(self, album_id: str) -> Album:
        album = await self.repo.find_by_id(album_id)
        if not album:
            raise NotFoundException("Álbum")
        return album

    async def create(self, payload: AlbumCreate) -> Album:
        artist = await self.artist_repo.find_by_id(payload.artist_id)
        if not artist:
            raise NotFoundException("Artista")
        album = Album(**payload.model_dump())
        return await self.repo.create(album)

    async def update(self, album_id: str, payload: AlbumUpdate) -> Album:
        album = await self.get_by_id(album_id)
        for field, value in payload.model_dump(exclude_unset=True).items():
            setattr(album, field, value)
        return await self.repo.update(album)

    async def delete(self, album_id: str) -> None:
        album = await self.get_by_id(album_id)
        await self.repo.delete(album)
        