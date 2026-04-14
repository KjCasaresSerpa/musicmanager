from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.artists.repository import ArtistRepository
from app.modules.artists.model import Artist
from app.modules.artists.schemas import ArtistCreate, ArtistUpdate, ArtistFilters
from app.common.exceptions.http_exceptions import NotFoundException
from app.common.utils.response import paginate


class ArtistService:
    def __init__(self, db: AsyncSession):
        self.repo = ArtistRepository(db)

    async def get_all(self, filters: ArtistFilters) -> dict:
        items, total = await self.repo.find_all(
            page=filters.page,
            limit=filters.limit,
            search=filters.search,
            genre=filters.genre,
            country=filters.country,
        )
        return paginate(items, total, filters.page, filters.limit)

    async def get_by_id(self, artist_id: str) -> Artist:
        artist = await self.repo.find_by_id(artist_id)
        if not artist:
            raise NotFoundException("Artista")
        return artist

    async def create(self, payload: ArtistCreate) -> Artist:
        artist = Artist(**payload.model_dump())
        return await self.repo.create(artist)

    async def update(self, artist_id: str, payload: ArtistUpdate) -> Artist:
        artist = await self.get_by_id(artist_id)
        for field, value in payload.model_dump(exclude_unset=True).items():
            setattr(artist, field, value)
        return await self.repo.update(artist)

    async def delete(self, artist_id: str) -> None:
        artist = await self.get_by_id(artist_id)
        await self.repo.delete(artist)
        