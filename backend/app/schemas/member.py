from datetime import date

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models.member import MembershipPlan
from app.schemas.user import UserRead


class MemberBase(BaseModel):
    plan: MembershipPlan
    plan_price: float = Field(gt=0)
    start_date: date
    end_date: date
    trainer_id: int | None = None


class MemberCreate(MemberBase):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=10, max_length=20)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class MemberRenew(MemberBase):
    phone: str = Field(min_length=10, max_length=20)


class MemberSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    plan: MembershipPlan
    start_date: date
    end_date: date
    plan_price: float
    user: UserRead


class MemberRead(MemberSummary):
    trainer: UserRead | None = None
