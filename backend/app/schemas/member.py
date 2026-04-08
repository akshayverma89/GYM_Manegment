from datetime import date

from pydantic import BaseModel, ConfigDict, EmailStr, Field, computed_field

from app.models.member import MembershipPlan
from app.schemas.user import UserRead

PLAN_PRICES = {
    MembershipPlan.monthly: 500.0,
    MembershipPlan.annual: 5500.0,
}


class MemberBase(BaseModel):
    plan: MembershipPlan
    start_date: date
    end_date: date
    trainer_id: int | None = None

    @computed_field  # type: ignore[prop-decorator]
    @property
    def plan_price(self) -> float:
        return PLAN_PRICES[self.plan]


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
