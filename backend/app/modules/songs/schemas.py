import enum
from pydantic import BaseModel
from datetime import datetime


class SongCreate(BaseModel):
    title: str
    artist_id: str
    album_id: str | None = None
    duration_seconds: int | None = None
    track_number: int | None = None
    genre: str | None = None
    lyrics: str | None = None
    is_explicit: bool = False


class SongUpdate(BaseModel):
    title: str | None = None
    album_id: str | None = None
    duration_seconds: int | None = None
    track_number: int | None = None
    genre: str | None = None
    lyrics: str | None = None
    is_explicit: bool | None = None


class SongPublic(BaseModel):
    id: str
    title: str
    artist_id: str
    album_id: str | None
    duration_seconds: int | None
    track_number: int | None
    genre: str | None
    is_explicit: bool
    play_count: int
    created_at: datetime

    model_config = {"from_attributes": True}


class SongFilters(BaseModel):
    search: str | None = None
    genre: str | None = None
    artist_id: str | None = None
    album_id: str | None = None
    is_explicit: bool | None = None
    page: int = 1
    limit: int = 20


class MoodType(str, enum.Enum):
    RELAXED = "relaxed"
    ENERGETIC = "energetic"
    MELANCHOLIC = "melancholic"
    HAPPY = "happy"
    FOCUSED = "focused"


MOOD_GENRES = {
    "relaxed": ["Jazz", "Ambient", "Lo-fi", "Acoustic", "Classical"],
    "energetic": ["Rock", "Electronic", "Trap", "Metal", "Hip-Hop"],
    "melancholic": ["Indie", "Soul", "Blues", "Alternative", "Folk"],
    "happy": ["Pop", "Funk", "Reggaeton", "Dance", "R&B"],
    "focused": ["Classical", "Instrumental", "Bossa Nova", "Post-Rock", "Ambient"],
}