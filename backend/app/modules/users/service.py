from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.users.repository import UserRepository
from app.modules.users.schemas import UserUpdate
from app.modules.users.model import User
from app.common.exceptions.http_exceptions import NotFoundException
from app.common.utils.response import paginate


class UserService:
    def __init__(self, db: AsyncSession):
        self.repo = UserRepository(db)

    async def get_all(
        self,
        page: int = 1,
        limit: int = 20,
        search: str | None = None,
    ) -> dict:
        items, total = await self.repo.find_all(page=page, limit=limit, search=search)
        return paginate(items, total, page, limit)

    async def get_by_id(self, user_id: str) -> User:
        user = await self.repo.find_by_id(user_id)
        if not user:
            raise NotFoundException("Usuario")
        return user

    async def update(self, user_id: str, payload: UserUpdate) -> User:
        user = await self.get_by_id(user_id)
        for field, value in payload.model_dump(exclude_unset=True).items():
            setattr(user, field, value)
        return await self.repo.update(user)

    async def delete(self, user_id: str) -> None:
        user = await self.get_by_id(user_id)
        await self.repo.delete(user)

    async def get_dashboard_stats(self) -> dict:
        from app.modules.songs.repository import SongRepository
        from app.modules.artists.repository import ArtistRepository
        from app.modules.albums.repository import AlbumRepository

        song_repo = SongRepository(self.repo.db)
        artist_repo = ArtistRepository(self.repo.db)
        album_repo = AlbumRepository(self.repo.db)

        song_stats = await song_repo.get_stats()
        _, total_artists = await artist_repo.find_all(limit=1)
        _, total_albums = await album_repo.find_all(limit=1)
        _, total_users = await self.repo.find_all(limit=1)

        return {
            "total_songs": song_stats["total_songs"],
            "total_artists": total_artists,
            "total_albums": total_albums,
            "total_users": total_users,
            "total_plays": song_stats["total_plays"],
            "explicit_songs": song_stats["explicit_count"],
        }
    