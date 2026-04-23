from sqlalchemy.ext.asyncio import AsyncSession
from app.modules.songs.repository import SongRepository
from app.modules.songs.model import Song
from app.modules.songs.schemas import SongCreate, SongUpdate, SongFilters, MOOD_GENRES
from app.modules.artists.repository import ArtistRepository
from app.modules.albums.repository import AlbumRepository
from app.common.exceptions.http_exceptions import NotFoundException
from app.common.utils.response import paginate


class SongService:
    def __init__(self, db: AsyncSession):
        self.repo = SongRepository(db)
        self.artist_repo = ArtistRepository(db)
        self.album_repo = AlbumRepository(db)

    async def get_all(self, filters: SongFilters) -> dict:
        items, total = await self.repo.find_all(
            page=filters.page,
            limit=filters.limit,
            search=filters.search,
            genre=filters.genre,
            artist_id=filters.artist_id,
            album_id=filters.album_id,
            is_explicit=filters.is_explicit,
        )
        return paginate(items, total, filters.page, filters.limit)

    async def get_by_id(self, song_id: str) -> Song:
        song = await self.repo.find_by_id(song_id)
        if not song:
            raise NotFoundException("Canción")
        return song

    async def create(self, payload: SongCreate) -> Song:
        if not await self.artist_repo.find_by_id(payload.artist_id):
            raise NotFoundException("Artista")
        if payload.album_id and not await self.album_repo.find_by_id(payload.album_id):
            raise NotFoundException("Álbum")
        song = Song(**payload.model_dump())
        return await self.repo.create(song)

    async def update(self, song_id: str, payload: SongUpdate) -> Song:
        song = await self.get_by_id(song_id)
        if payload.album_id and not await self.album_repo.find_by_id(payload.album_id):
            raise NotFoundException("Álbum")
        for field, value in payload.model_dump(exclude_unset=True).items():
            setattr(song, field, value)
        return await self.repo.update(song)

    async def delete(self, song_id: str) -> None:
        song = await self.get_by_id(song_id)
        await self.repo.delete(song)

    async def play(self, song_id: str) -> dict:
        await self.get_by_id(song_id)
        await self.repo.increment_play_count(song_id)
        return {"message": "Reproducción registrada"}

    async def get_stats(self) -> dict:
        return await self.repo.get_stats()

    async def get_by_mood(self, mood: str) -> dict:
        genres = MOOD_GENRES.get(mood.lower(), [])
        if not genres:
            return {"mood": mood, "songs": [], "artists": [], "albums": []}

        artist_repo = ArtistRepository(self.repo.db)
        album_repo = AlbumRepository(self.repo.db)

        all_songs: list = []
        all_artists: list = []
        all_albums: list = []

        for genre in genres:
            songs, _ = await self.repo.find_all(genre=genre, limit=5, page=1)
            artists, _ = await artist_repo.find_all(genre=genre, limit=3, page=1)
            albums, _ = await album_repo.find_all(genre=genre, limit=3, page=1)
            all_songs.extend(songs)
            all_artists.extend(artists)
            all_albums.extend(albums)

        seen_songs: set = set()
        seen_artists: set = set()
        seen_albums: set = set()
        unique_songs: list = []
        unique_artists: list = []
        unique_albums: list = []

        for s in all_songs:
            if s.id not in seen_songs:
                seen_songs.add(s.id)
                unique_songs.append(s)

        for a in all_artists:
            if a.id not in seen_artists:
                seen_artists.add(a.id)
                unique_artists.append(a)

        for al in all_albums:
            if al.id not in seen_albums:
                seen_albums.add(al.id)
                unique_albums.append(al)

        return {
            "mood": mood,
            "songs": unique_songs[:10],
            "artists": unique_artists[:6],
            "albums": unique_albums[:6],
        }