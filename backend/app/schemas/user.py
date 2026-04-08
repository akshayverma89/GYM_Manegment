from pydantic import BaseModel, ConfigDict, EmailStr

from app.models.user import Role


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    unique_id: str | None = None
    role: Role
    name: str
    phone: str
    email: EmailStr
