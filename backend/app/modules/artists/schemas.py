from pydantic import BaseModel
from datetime import datetime


class ArtistCreate(BaseModel):
    name: str
    bio: str | None = None
    country: str | None = None
    genre: str | None = None
    formed_year: int | None = None
    image_url: str | None = None


class ArtistUpdate(BaseModel):
    name: str | None = None
    bio: str | None = None
    country: str | None = None
    genre: str | None = None
    formed_year: int | None = None
    image_url: str | None = None


class ArtistPublic(BaseModel):
    id: str
    name: str
    bio: str | None
    country: str | None
    genre: str | None
    formed_year: int | None
    image_url: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class ArtistFilters(BaseModel):
    search: str | None = None
    genre: str | None = None
    country: str | None = None
    page: int = 1
    limit: int = 20
    