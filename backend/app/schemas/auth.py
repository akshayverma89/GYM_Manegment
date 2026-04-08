from pydantic import BaseModel

from app.models.user import Role
from app.schemas.user import UserRead


class LoginRequest(BaseModel):
    role: Role
    identifier: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserRead
