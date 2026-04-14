from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from app.modules.artists.model import Artist


class ArtistRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def find_by_id(self, artist_id: str) -> Artist | None:
        result = await self.db.execute(select(Artist).where(Artist.id == artist_id))
        return result.scalar_one_or_none()

    async def find_all(
        self,
        page: int = 1,
        limit: int = 20,
        search: str | None = None,
        genre: str | None = None,
        country: str | None = None,
    ):
        query = select(Artist)
        count_query = select(func.count()).select_from(Artist)

        filters = []
        if search:
            filters.append(Artist.name.ilike(f"%{search}%"))
        if genre:
            filters.append(Artist.genre.ilike(f"%{genre}%"))
        if country:
            filters.append(Artist.country.ilike(f"%{country}%"))

        if filters:
            query = query.where(and_(*filters))
            count_query = count_query.where(and_(*filters))

        total_result = await self.db.execute(count_query)
        total = total_result.scalar()

        query = query.offset((page - 1) * limit).limit(limit).order_by(Artist.name.asc())
        result = await self.db.execute(query)
        return result.scalars().all(), total

    async def create(self, artist: Artist) -> Artist:
        self.db.add(artist)
        await self.db.flush()
        await self.db.refresh(artist)
        return artist

    async def update(self, artist: Artist) -> Artist:
        await self.db.flush()
        await self.db.refresh(artist)
        return artist

    async def delete(self, artist: Artist) -> None:
        await self.db.delete(artist)
        await self.db.flush()
        