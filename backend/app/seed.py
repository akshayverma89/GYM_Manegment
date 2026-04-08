from datetime import date, timedelta

from sqlalchemy import select

from app.core.security import get_password_hash
from app.db.init_db import init_db
from app.db.session import SessionLocal
from app.models.finance import Investment
from app.models.member import Member, MembershipPlan
from app.models.trainer import Trainer
from app.models.user import Role, User
from app.services.invoice import invoice_service
from app.services.user_management import user_management_service


def seed() -> None:
    init_db()
    with SessionLocal() as db:
        user_management_service.ensure_owner(db)

        trainer_user = db.scalar(select(User).where(User.phone == "9000000002"))
        if trainer_user is None:
            trainer_user = User(
                role=Role.trainer,
                name="Arjun Trainer",
                phone="9000000002",
                email="trainer@example.com",
                password_hash=get_password_hash("trainer123"),
            )
            db.add(trainer_user)
            db.flush()
            db.add(Trainer(user_id=trainer_user.id))

        member_user = db.scalar(select(User).where(User.phone == "9000000001"))
        if member_user is None:
            member_user = User(
                role=Role.member,
                name="Riya Member",
                phone="9000000001",
                email="member@example.com",
                password_hash=get_password_hash("member123"),
            )
            db.add(member_user)
            db.flush()
            member = Member(
                user_id=member_user.id,
                plan=MembershipPlan.monthly,
                start_date=date.today(),
                end_date=date.today() + timedelta(days=30),
                trainer_id=trainer_user.id,
                plan_price=500.0,
            )
            db.add(member)
            db.flush()
            invoice_service.create_membership_invoice(db, member, 500.0, "Seed monthly membership")

        if not db.scalar(select(Investment).limit(1)):
            db.add_all(
                [
                    Investment(amount=8000, description="Equipment upgrade", date=date.today() - timedelta(days=35)),
                    Investment(amount=3000, description="Floor maintenance", date=date.today() - timedelta(days=8)),
                ]
            )
        db.commit()


if __name__ == "__main__":
    seed()
