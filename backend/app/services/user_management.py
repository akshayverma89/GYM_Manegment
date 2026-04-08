from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_password_hash
from app.models.member import Member
from app.models.trainer import Trainer
from app.models.user import Role, User
from app.schemas.member import MemberCreate
from app.schemas.trainer import TrainerCreate


class UserManagementService:
    def create_member(self, db: Session, payload: MemberCreate) -> Member:
        existing = db.scalar(select(User).where(or_(User.phone == payload.phone, User.email == payload.email)))
        if existing:
            raise ValueError("Phone number or email already in use")

        user = User(
            role=Role.member,
            name=payload.name,
            phone=payload.phone,
            email=payload.email,
            password_hash=get_password_hash(payload.password),
        )
        db.add(user)
        db.flush()
        member = Member(
            user_id=user.id,
            plan=payload.plan,
            start_date=payload.start_date,
            end_date=payload.end_date,
            trainer_id=payload.trainer_id,
            plan_price=payload.plan_price,
        )
        db.add(member)
        db.commit()
        db.refresh(member)
        return member

    def create_trainer(self, db: Session, payload: TrainerCreate) -> Trainer:
        existing = db.scalar(select(User).where(or_(User.phone == payload.phone, User.email == payload.email)))
        if existing:
            raise ValueError("Phone number or email already in use")

        user = User(
            role=Role.trainer,
            name=payload.name,
            phone=payload.phone,
            email=payload.email,
            password_hash=get_password_hash(payload.password),
        )
        db.add(user)
        db.flush()
        trainer = Trainer(user_id=user.id)
        db.add(trainer)
        db.commit()
        db.refresh(trainer)
        return trainer

    def ensure_owner(self, db: Session) -> None:
        existing_owner = db.scalar(
            select(User).where(
                or_(
                    User.role == Role.owner,
                    User.unique_id == settings.owner_unique_id,
                    User.email == settings.owner_alert_email,
                )
            )
        )
        if existing_owner:
            if existing_owner.role != Role.owner:
                existing_owner.role = Role.owner
            if not existing_owner.unique_id:
                existing_owner.unique_id = settings.owner_unique_id
            db.add(existing_owner)
            db.commit()
            return

        owner = User(
            unique_id=settings.owner_unique_id,
            role=Role.owner,
            name="Gym Owner",
            phone="9000000000",
            email=settings.owner_alert_email,
            password_hash=get_password_hash("owner123"),
        )
        db.add(owner)
        db.commit()


user_management_service = UserManagementService()
