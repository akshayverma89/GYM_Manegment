from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import get_db, require_roles
from app.models.user import Role, User
from app.services.dashboard import dashboard_service

router = APIRouter()


@router.get("/owner")
def owner_dashboard(
    month: int | None = Query(default=None, ge=1, le=12),
    year: int | None = Query(default=None, ge=2000, le=2100),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(Role.owner)),
) -> dict:
    return dashboard_service.owner_dashboard(db=db, month=month, year=year)


@router.get("/trainer")
def trainer_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(Role.trainer)),
) -> dict:
    return dashboard_service.trainer_dashboard(db=db, trainer_user_id=current_user.id)


@router.get("/member")
def member_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(Role.member)),
) -> dict:
    return dashboard_service.member_dashboard(db=db, member_user_id=current_user.id)


@router.get("/reports")
def reports(
    month: int | None = Query(default=None, ge=1, le=12),
    year: int | None = Query(default=None, ge=2000, le=2100),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(Role.owner)),
) -> dict:
    return dashboard_service.reports(db=db, month=month, year=year)
