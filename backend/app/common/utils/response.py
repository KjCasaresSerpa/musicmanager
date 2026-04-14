from typing import Any, Generic, TypeVar
from pydantic import BaseModel

T = TypeVar("T")


class StandardResponse(BaseModel, Generic[T]):
    data: T
    message: str = "OK"


class PaginatedMeta(BaseModel):
    total: int
    page: int
    limit: int
    total_pages: int


class PaginatedResponse(BaseModel, Generic[T]):
    data: list[T]
    meta: PaginatedMeta
    message: str = "OK"


def paginate(items: list[Any], total: int, page: int, limit: int) -> dict:
    return {
        "data": items,
        "meta": {
            "total": total,
            "page": page,
            "limit": limit,
            "total_pages": -(-total // limit),
        },
        "message": "OK",
    }
