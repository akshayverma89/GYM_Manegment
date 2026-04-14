import enum
from datetime import date

from sqlalchemy import Date, Enum, Float, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


class MembershipPlan(str, enum.Enum):
    monthly = "monthly"
    three_months = "three_months"
    annual = "annual"


class Member(Base):
    __tablename__ = "members"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True, nullable=False)
    plan: Mapped[MembershipPlan] = mapped_column(Enum(MembershipPlan), nullable=False)
    start_date: Mapped[date] = mapped_column(Date, nullable=False)
    end_date: Mapped[date] = mapped_column(Date, nullable=False)
    trainer_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    plan_price: Mapped[float] = mapped_column(Float, nullable=False)

    user = relationship("User", foreign_keys=[user_id], back_populates="member_profile")
    trainer = relationship("User", foreign_keys=[trainer_id])
    invoices = relationship("Invoice", back_populates="member")
