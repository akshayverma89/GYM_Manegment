from app.db.base import *  # noqa: F401,F403
from app.db.session import Base, SessionLocal, engine
from app.services.user_management import user_management_service


def init_db() -> None:
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        user_management_service.ensure_owner(db)
