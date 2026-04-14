from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from app.modules.albums.model import Album


class AlbumRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def find_by_id(self, album_id: str) -> Album | None:
        result = await self.db.execute(select(Album).where(Album.id == album_id))
        return result.scalar_one_or_none()

    async def find_all(
        self,
        page: int = 1,
        limit: int = 20,
        search: str | None = None,
        artist_id: str | None = None,
        genre: str | None = None,
        release_year: int | None = None,
    ):
        query = select(Album)
        count_query = select(func.count()).select_from(Album)

        filters = []
        if search:
            filters.append(Album.title.ilike(f"%{search}%"))
        if artist_id:
            filters.append(Album.artist_id == artist_id)
        if genre:
            filters.append(Album.genre.ilike(f"%{genre}%"))
        if release_year:
            filters.append(Album.release_year == release_year)

        if filters:
            query = query.where(and_(*filters))
            count_query = count_query.where(and_(*filters))

        total_result = await self.db.execute(count_query)
        total = total_result.scalar()

        query = query.offset((page - 1) * limit).limit(limit).order_by(Album.release_year.desc())
        result = await self.db.execute(query)
        return result.scalars().all(), total

    async def create(self, album: Album) -> Album:
        self.db.add(album)
        await self.db.flush()
        await self.db.refresh(album)
        return album

    async def update(self, album: Album) -> Album:
        await self.db.flush()
        await self.db.refresh(album)
        return album

    async def delete(self, album: Album) -> None:
        await self.db.delete(album)
        await self.db.flush()
        