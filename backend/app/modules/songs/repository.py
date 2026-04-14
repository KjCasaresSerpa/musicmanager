from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, update
from app.modules.songs.model import Song


class SongRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def find_by_id(self, song_id: str) -> Song | None:
        result = await self.db.execute(select(Song).where(Song.id == song_id))
        return result.scalar_one_or_none()

    async def find_all(
        self,
        page: int = 1,
        limit: int = 20,
        search: str | None = None,
        genre: str | None = None,
        artist_id: str | None = None,
        album_id: str | None = None,
        is_explicit: bool | None = None,
    ):
        query = select(Song)
        count_query = select(func.count()).select_from(Song)

        filters = []
        if search:
            filters.append(Song.title.ilike(f"%{search}%"))
        if genre:
            filters.append(Song.genre.ilike(f"%{genre}%"))
        if artist_id:
            filters.append(Song.artist_id == artist_id)
        if album_id:
            filters.append(Song.album_id == album_id)
        if is_explicit is not None:
            filters.append(Song.is_explicit == is_explicit)

        if filters:
            query = query.where(and_(*filters))
            count_query = count_query.where(and_(*filters))

        total_result = await self.db.execute(count_query)
        total = total_result.scalar()

        query = (
            query.offset((page - 1) * limit)
            .limit(limit)
            .order_by(Song.play_count.desc(), Song.title.asc())
        )
        result = await self.db.execute(query)
        return result.scalars().all(), total

    async def increment_play_count(self, song_id: str) -> None:
        await self.db.execute(
            update(Song)
            .where(Song.id == song_id)
            .values(play_count=Song.play_count + 1)
        )
        await self.db.flush()

    async def get_stats(self) -> dict:
        total = await self.db.execute(select(func.count()).select_from(Song))
        total_plays = await self.db.execute(select(func.sum(Song.play_count)))
        explicit_count = await self.db.execute(
            select(func.count()).select_from(Song).where(Song.is_explicit == True)
        )
        return {
            "total_songs": total.scalar() or 0,
            "total_plays": total_plays.scalar() or 0,
            "explicit_count": explicit_count.scalar() or 0,
        }

    async def create(self, song: Song) -> Song:
        self.db.add(song)
        await self.db.flush()
        await self.db.refresh(song)
        return song

    async def update(self, song: Song) -> Song:
        await self.db.flush()
        await self.db.refresh(song)
        return song

    async def delete(self, song: Song) -> None:
        await self.db.delete(song)
        await self.db.flush()
        