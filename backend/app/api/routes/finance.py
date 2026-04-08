from fastapi import APIRouter, Depends, Query, status
from sqlalchemy import extract, select
from sqlalchemy.orm import Session

from app.api.deps import get_db, require_roles
from app.models.finance import Investment, Invoice
from app.models.user import Role, User
from app.schemas.finance import InvestmentCreate, InvestmentRead, RevenueRead

router = APIRouter()


def _apply_month_year_filter(stmt, date_column, month: int | None, year: int | None):
    if month:
        stmt = stmt.where(extract("month", date_column) == month)
    if year:
        stmt = stmt.where(extract("year", date_column) == year)
    return stmt


@router.get("/revenue", response_model=list[RevenueRead])
def list_revenue(
    month: int | None = Query(default=None, ge=1, le=12),
    year: int | None = Query(default=None, ge=2000, le=2100),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(Role.owner)),
) -> list[RevenueRead]:
    stmt = select(Invoice).order_by(Invoice.date.desc())
    stmt = _apply_month_year_filter(stmt, Invoice.date, month, year)
    return [RevenueRead.model_validate(item) for item in db.scalars(stmt).all()]


@router.get("/investments", response_model=list[InvestmentRead])
def list_investments(
    month: int | None = Query(default=None, ge=1, le=12),
    year: int | None = Query(default=None, ge=2000, le=2100),
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(Role.owner)),
) -> list[InvestmentRead]:
    stmt = select(Investment).order_by(Investment.date.desc())
    stmt = _apply_month_year_filter(stmt, Investment.date, month, year)
    return [InvestmentRead.model_validate(item) for item in db.scalars(stmt).all()]


@router.post("/investments", response_model=InvestmentRead, status_code=status.HTTP_201_CREATED)
def create_investment(
    payload: InvestmentCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles(Role.owner)),
) -> InvestmentRead:
    item = Investment(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return InvestmentRead.model_validate(item)
