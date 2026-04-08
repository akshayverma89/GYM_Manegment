import enum

from sqlalchemy import Enum, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


class Role(str, enum.Enum):
    owner = "owner"
    trainer = "trainer"
    member = "member"


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    unique_id: Mapped[str | None] = mapped_column(String(50), unique=True, nullable=True)
    role: Mapped[Role] = mapped_column(Enum(Role), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    phone: Mapped[str] = mapped_column(String(20), unique=True, nullable=False, index=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)

    member_profile = relationship("Member", back_populates="user", uselist=False, foreign_keys="Member.user_id")
    trainer_profile = relationship("Trainer", back_populates="user", uselist=False, foreign_keys="Trainer.user_id")
    attendance_records = relationship("Attendance", back_populates="user")
