from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import Select, delete, or_, select
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_db, require_roles
from app.models.attendance import Attendance
from app.models.finance import Invoice
from app.models.member import Member
from app.models.user import Role, User
from app.schemas.member import MemberCreate, MemberRead, MemberRenew, MemberSummary
from app.services.invoice import invoice_service
from app.services.user_management import user_management_service

router = APIRouter()


def _plan_label(plan) -> str:
    return plan.value.replace("_", " ").title()


@router.get("/", response_model=list[MemberSummary])
def list_members(
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(Role.owner, Role.trainer)),
) -> list[MemberSummary]:
    stmt: Select[tuple[Member]] = (
        select(Member)
        .options(joinedload(Member.user), joinedload(Member.trainer))
        .order_by(Member.end_date.asc())
    )
    if search:
        stmt = stmt.join(Member.user).where(
            or_(User.name.ilike(f"%{search}%"), User.phone.ilike(f"%{search}%"), User.email.ilike(f"%{search}%"))
        )
    members = db.scalars(stmt).unique().all()
    return [MemberSummary.model_validate(member) for member in members]


@router.post("/", response_model=MemberRead, status_code=status.HTTP_201_CREATED)
def create_member(
    payload: MemberCreate,
    db: Session = Depends(get_db),
    owner: User = Depends(require_roles(Role.owner)),
) -> MemberRead:
    try:
        member = user_management_service.create_member(db=db, payload=payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    invoice = invoice_service.create_membership_invoice(
        db=db,
        member=member,
        amount=payload.plan_price,
        details=f"{_plan_label(payload.plan)} membership created by {owner.name}",
    )
    invoice_service.send_invoice_email(member=member, invoice=invoice)
    return MemberRead.model_validate(member)


@router.get("/{member_id}", response_model=MemberRead)
def get_member(
    member_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(Role.owner, Role.trainer, Role.member)),
) -> MemberRead:
    member = db.scalar(
        select(Member).options(joinedload(Member.user), joinedload(Member.trainer)).where(Member.id == member_id)
    )
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")
    if current_user.role == Role.member and member.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed")
    if current_user.role == Role.trainer and member.trainer_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed")
    return MemberRead.model_validate(member)


@router.post("/renew", response_model=MemberRead)
def renew_membership(
    payload: MemberRenew,
    db: Session = Depends(get_db),
    owner: User = Depends(require_roles(Role.owner)),
) -> MemberRead:
    member = db.scalar(
        select(Member).options(joinedload(Member.user), joinedload(Member.trainer)).join(Member.user).where(User.phone == payload.phone)
    )
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")

    member.plan = payload.plan
    member.start_date = payload.start_date
    member.end_date = payload.end_date
    member.plan_price = payload.plan_price
    if payload.trainer_id is not None:
        member.trainer_id = payload.trainer_id
    db.add(member)
    db.commit()
    db.refresh(member)

    invoice = invoice_service.create_membership_invoice(
        db=db,
        member=member,
        amount=payload.plan_price,
        details=f"{_plan_label(payload.plan)} membership renewed by {owner.name}",
    )
    invoice_service.send_invoice_email(member=member, invoice=invoice)
    return MemberRead.model_validate(member)


@router.get("/meta/expiring")
def expiring_memberships(
    days: int = Query(default=7, ge=0, le=30),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(Role.owner)),
) -> dict[str, list[dict[str, str]]]:
    limit = date.today() + timedelta(days=days)
    members = db.scalars(select(Member).options(joinedload(Member.user))).all()
    items = [
        {
            "name": member.user.name,
            "phone": member.user.phone,
            "email": member.user.email,
            "end_date": member.end_date.isoformat(),
            "status": "expired" if member.end_date < date.today() else "expiring",
        }
        for member in members
        if member.end_date <= limit
    ]
    return {"items": items}


@router.get("/{member_id}/invoices")
def get_member_invoices(
    member_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(Role.owner, Role.member)),
) -> list[dict[str, str | float | int]]:
    invoices = db.scalars(select(Invoice).where(Invoice.member_id == member_id).order_by(Invoice.date.desc())).all()
    return [
        {"id": invoice.id, "amount": invoice.amount, "date": invoice.date.isoformat(), "details": invoice.details}
        for invoice in invoices
    ]


@router.delete("/{member_id}")
def delete_member(
    member_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(Role.owner)),
) -> dict[str, str]:
    member = db.scalar(select(Member).where(Member.id == member_id))
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Member not found")
    user_id = member.user_id
    db.execute(delete(Invoice).where(Invoice.member_id == member_id))
    db.delete(member)
    db.execute(delete(Attendance).where(Attendance.user_id == user_id))
    user = db.get(User, user_id)
    if user:
        db.delete(user)
    db.commit()
    return {"message": "Member deleted successfully"}
