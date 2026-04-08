from datetime import datetime

import pytz
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import delete, func, select, update
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_db, require_roles
from app.models.attendance import Attendance
from app.models.member import Member
from app.models.trainer import Trainer
from app.models.user import Role, User
from app.schemas.trainer import TrainerCreate, TrainerRead
from app.services.user_management import user_management_service

router = APIRouter()

IST = pytz.timezone("Asia/Kolkata")


@router.get("/", response_model=list[TrainerRead])
def list_trainers(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(Role.owner, Role.trainer)),
) -> list[TrainerRead]:
    trainers = db.scalars(select(Trainer).options(joinedload(Trainer.user)).order_by(Trainer.id.desc())).all()
    return [TrainerRead.model_validate(trainer) for trainer in trainers]


@router.post("/", response_model=TrainerRead, status_code=status.HTTP_201_CREATED)
def create_trainer(
    payload: TrainerCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(Role.owner)),
) -> TrainerRead:
    try:
        trainer = user_management_service.create_trainer(db=db, payload=payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    return TrainerRead.model_validate(trainer)


@router.get("/attendance")
def trainer_attendance(
    month: int = Query(ge=1, le=12),
    year: int = Query(ge=2000, le=2100),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(Role.owner)),
) -> list[dict]:
    trainers = db.scalars(select(Trainer).options(joinedload(Trainer.user)).order_by(Trainer.id)).all()
    result = []
    for trainer in trainers:
        stmt = (
            select(Attendance)
            .where(
                Attendance.user_id == trainer.user_id,
                Attendance.role == "trainer",
                func.strftime("%m", Attendance.check_in) == f"{month:02d}",
                func.strftime("%Y", Attendance.check_in) == str(year),
            )
            .order_by(Attendance.check_in.asc())
        )
        records = db.scalars(stmt).all()

        logs = []
        total_hours = 0.0
        unique_dates = set()
        for rec in records:
            duration_hours = None
            if rec.check_out:
                delta = rec.check_out - rec.check_in
                duration_hours = round(delta.total_seconds() / 3600, 2)
                total_hours += duration_hours

            check_in_dt = rec.check_in
            log_date = check_in_dt.strftime("%Y-%m-%d") if check_in_dt else None
            if log_date:
                unique_dates.add(log_date)

            logs.append(
                {
                    "id": rec.id,
                    "date": log_date,
                    "check_in": check_in_dt.strftime("%I:%M %p") if check_in_dt else None,
                    "check_out": rec.check_out.strftime("%I:%M %p") if rec.check_out else None,
                    "duration_hours": duration_hours,
                }
            )

        result.append(
            {
                "trainer_id": trainer.id,
                "user_id": trainer.user_id,
                "name": trainer.user.name,
                "phone": trainer.user.phone,
                "total_days": len(unique_dates),
                "total_hours": round(total_hours, 2),
                "logs": logs,
            }
        )
    return result


@router.get("/{trainer_id}/members")
def trainer_members(
    trainer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(Role.owner, Role.trainer)),
) -> list[dict[str, str]]:
    trainer = db.scalar(select(Trainer).where(Trainer.id == trainer_id))
    if not trainer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trainer not found")
    if current_user.role == Role.trainer and trainer.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed")
    members = db.scalars(select(Member).options(joinedload(Member.user)).where(Member.trainer_id == trainer.user_id)).all()
    return [
        {
            "id": str(member.id),
            "name": member.user.name,
            "phone": member.user.phone,
            "plan": member.plan.value,
            "end_date": member.end_date.isoformat(),
        }
        for member in members
    ]


@router.delete("/{trainer_id}")
def delete_trainer(
    trainer_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(Role.owner)),
) -> dict[str, str]:
    trainer = db.scalar(select(Trainer).where(Trainer.id == trainer_id))
    if not trainer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trainer not found")
    user_id = trainer.user_id
    db.execute(update(Member).where(Member.trainer_id == user_id).values(trainer_id=None))
    db.delete(trainer)
    db.execute(delete(Attendance).where(Attendance.user_id == user_id))
    user = db.get(User, user_id)
    if user:
        db.delete(user)
    db.commit()
    return {"message": "Trainer deleted successfully"}
