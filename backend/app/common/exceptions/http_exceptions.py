from fastapi import HTTPException, status


class NotFoundException(HTTPException):
    def __init__(self, resource: str = "Recurso"):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"message": f"{resource} no encontrado", "code": "NOT_FOUND"},
        )


class UnauthorizedException(HTTPException):
    def __init__(self, detail: str = "No autenticado"):
        super().__init__(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"message": detail, "code": "UNAUTHORIZED"},
            headers={"WWW-Authenticate": "Bearer"},
        )


class ForbiddenException(HTTPException):
    def __init__(self, detail: str = "Sin permisos suficientes"):
        super().__init__(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"message": detail, "code": "FORBIDDEN"},
        )


class ConflictException(HTTPException):
    def __init__(self, detail: str = "El recurso ya existe"):
        super().__init__(
            status_code=status.HTTP_409_CONFLICT,
            detail={"message": detail, "code": "CONFLICT"},
        )


class BadRequestException(HTTPException):
    def __init__(self, detail: str = "Solicitud inválida"):
        super().__init__(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"message": detail, "code": "BAD_REQUEST"},
        )
        