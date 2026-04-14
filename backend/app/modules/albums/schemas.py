from pydantic import BaseModel
from datetime import datetime


class AlbumCreate(BaseModel):
    title: str
    artist_id: str
    release_year: int | None = None
    genre: str | None = None
    cover_url: str | None = None
    description: str | None = None


class AlbumUpdate(BaseModel):
    title: str | None = None
    release_year: int | None = None
    genre: str | None = None
    cover_url: str | None = None
    description: str | None = None


class AlbumPublic(BaseModel):
    id: str
    title: str
    artist_id: str
    release_year: int | None
    genre: str | None
    cover_url: str | None
    description: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class AlbumFilters(BaseModel):
    search: str | None = None
    artist_id: str | None = None
    genre: str | None = None
    release_year: int | None = None
    page: int = 1
    limit: int = 20
    