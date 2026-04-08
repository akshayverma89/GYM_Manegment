from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.schemas.user import UserRead


class TrainerCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=10, max_length=20)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class TrainerRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user: UserRead
