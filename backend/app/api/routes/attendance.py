import logging
import math
from datetime import date, datetime

import pytz
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.deps import get_db, require_roles
from app.core.security import verify_password
from app.models.attendance import Attendance
from app.models.member import Member
from app.models.trainer import Trainer
from app.models.user import Role, User
from app.schemas.attendance import AttendanceActionRequest, AttendanceRead

logger = logging.getLogger(__name__)

router = APIRouter()

IST = pytz.timezone("Asia/Kolkata")

GYM_LAT = 22.7598877
GYM_LNG = 75.8643495
MAX_DISTANCE_METERS = 120
MAX_ACCURACY_METERS = 120


def _ist_now() -> datetime:
    return datetime.now(IST)


def _haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Return distance in meters between two lat/lng points using the Haversine formula."""
    earth_radius_meters = 6371000
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return earth_radius_meters * c


def _validate_gym_proximity(latitude: float, longitude: float, accuracy: float) -> tuple[float, float]:
    """Validate GPS signal quality and distance before any attendance write."""
    distance = round(_haversine(GYM_LAT, GYM_LNG, latitude, longitude), 1)
    rounded_accuracy = round(accuracy, 1)

    logger.info(
        "GEO-CHECK user_coords=(%.7f, %.7f) gym_coords=(%.7f, %.7f) distance=%.1f m accuracy=%.1f m distance_limit=%d m accuracy_limit=%d m",
        latitude,
        longitude,
        GYM_LAT,
        GYM_LNG,
        distance,
        rounded_accuracy,
        MAX_DISTANCE_METERS,
        MAX_ACCURACY_METERS,
    )

    if rounded_accuracy > MAX_ACCURACY_METERS:
        logger.warning(
            "BLOCKED - weak GPS signal accuracy=%.1f m (limit %d m)",
            rounded_accuracy,
            MAX_ACCURACY_METERS,
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="GPS signal too weak. Move to open area.",
        )

    if distance <= MAX_DISTANCE_METERS:
        logger.info("ALLOWED - user is %.1f m away with %.1f m accuracy", distance, rounded_accuracy)
        return distance, rounded_accuracy

    logger.warning(
        "BLOCKED - user is %.1f m away with %.1f m accuracy (limit %d m)",
        distance,
        rounded_accuracy,
        MAX_DISTANCE_METERS,
    )
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You are outside gym range",
    )


@router.get("/", response_model=list[AttendanceRead])
def list_attendance(
    month: int | None = Query(default=None, ge=1, le=12),
    year: int | None = Query(default=None, ge=2000, le=2100),
    day: date | None = Query(default=None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(Role.owner, Role.trainer, Role.member)),
) -> list[AttendanceRead]:
    stmt = select(Attendance).order_by(Attendance.check_in.desc())
    if month:
        stmt = stmt.where(func.strftime("%m", Attendance.check_in) == f"{month:02d}")
    if year:
        stmt = stmt.where(func.strftime("%Y", Attendance.check_in) == str(year))
    if day:
        stmt = stmt.where(func.strftime("%d", Attendance.check_in) == f"{day.day:02d}")
        stmt = stmt.where(func.strftime("%m", Attendance.check_in) == f"{day.month:02d}")
        stmt = stmt.where(func.strftime("%Y", Attendance.check_in) == str(day.year))
    if current_user.role == Role.member:
        stmt = stmt.where(Attendance.user_id == current_user.id)
    attendance = db.scalars(stmt).all()
    return [AttendanceRead.model_validate(item) for item in attendance]


@router.post("/check-in")
def check_in(payload: AttendanceActionRequest, db: Session = Depends(get_db)):
    distance, accuracy = _validate_gym_proximity(
        payload.latitude,
        payload.longitude,
        payload.accuracy,
    )

    user = db.scalar(select(User).where(User.phone == payload.phone, User.role == Role.member))
    role_label = "member"

    if not user:
        user = db.scalar(select(User).where(User.phone == payload.phone, User.role == Role.trainer))
        role_label = "trainer"

    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    if role_label == "member":
        member = db.scalar(select(Member).where(Member.user_id == user.id))
        if not member or member.end_date < date.today():
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Membership expired")

    if role_label == "trainer":
        trainer = db.scalar(select(Trainer).where(Trainer.user_id == user.id))
        if not trainer:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trainer profile not found")

    open_entry = db.scalar(
        select(Attendance).where(Attendance.user_id == user.id, Attendance.check_out.is_(None))
    )
    if open_entry:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"{'Trainer' if role_label == 'trainer' else 'Member'} already checked in - please check out first",
        )

    entry = Attendance(user_id=user.id, role=role_label, check_in=_ist_now())
    db.add(entry)
    db.commit()
    db.refresh(entry)

    result = AttendanceRead.model_validate(entry)
    result.distance = round(distance)
    result.accuracy = round(accuracy)
    result.message = "Check-in successful"
    return result


@router.post("/check-out")
def check_out(payload: AttendanceActionRequest, db: Session = Depends(get_db)):
    distance, accuracy = _validate_gym_proximity(
        payload.latitude,
        payload.longitude,
        payload.accuracy,
    )

    user = db.scalar(select(User).where(User.phone == payload.phone, User.role == Role.member))

    if not user:
        user = db.scalar(select(User).where(User.phone == payload.phone, User.role == Role.trainer))

    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    entry = db.scalar(
        select(Attendance).where(Attendance.user_id == user.id, Attendance.check_out.is_(None))
    )
    if not entry:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No active check-in found")

    entry.check_out = _ist_now()
    entry.workout_log = payload.workout_log
    db.add(entry)
    db.commit()
    db.refresh(entry)

    result = AttendanceRead.model_validate(entry)
    result.distance = round(distance)
    result.accuracy = round(accuracy)
    result.message = "Check-out successful"
    return result
