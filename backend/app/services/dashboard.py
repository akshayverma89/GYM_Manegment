from datetime import date

from sqlalchemy import extract, func, select
from sqlalchemy.orm import Session, joinedload

from app.models.attendance import Attendance
from app.models.finance import Investment, Invoice
from app.models.member import Member


class DashboardService:
    def _apply_month_year_filter(self, stmt, date_column, month: int | None, year: int | None):
        if month:
            stmt = stmt.where(extract("month", date_column) == month)
        if year:
            stmt = stmt.where(extract("year", date_column) == year)
        return stmt

    def _invoice_total(self, db: Session, month: int | None, year: int | None) -> float:
        stmt = select(func.coalesce(func.sum(Invoice.amount), 0.0))
        stmt = self._apply_month_year_filter(stmt, Invoice.date, month, year)
        return db.scalar(stmt) or 0.0

    def _investment_total(self, db: Session, month: int | None, year: int | None) -> float:
        stmt = select(func.coalesce(func.sum(Investment.amount), 0.0))
        stmt = self._apply_month_year_filter(stmt, Investment.date, month, year)
        return db.scalar(stmt) or 0.0

    def _attendance_total(self, db: Session, month: int | None, year: int | None) -> int:
        stmt = select(func.count(Attendance.id))
        stmt = self._apply_month_year_filter(stmt, Attendance.check_in, month, year)
        return db.scalar(stmt) or 0

    def _monthly_invoice_map(self, db: Session, year: int | None) -> dict[int, float]:
        stmt = select(
            extract("month", Invoice.date).label("month"),
            func.coalesce(func.sum(Invoice.amount), 0.0).label("amount"),
        ).group_by(extract("month", Invoice.date))
        if year:
            stmt = stmt.where(extract("year", Invoice.date) == year)
        return {int(month): amount or 0.0 for month, amount in db.execute(stmt).all()}

    def _monthly_investment_map(self, db: Session, year: int | None) -> dict[int, float]:
        stmt = select(
            extract("month", Investment.date).label("month"),
            func.coalesce(func.sum(Investment.amount), 0.0).label("amount"),
        ).group_by(extract("month", Investment.date))
        if year:
            stmt = stmt.where(extract("year", Investment.date) == year)
        return {int(month): amount or 0.0 for month, amount in db.execute(stmt).all()}

    def owner_dashboard(self, db: Session, month: int | None, year: int | None) -> dict:
        income_total = self._invoice_total(db, month, year)
        investment_total = self._investment_total(db, month, year)
        profit_total = income_total - investment_total
        attendance_total = self._attendance_total(db, month, year)

        members_stmt = select(func.count(Member.id)).where(Member.end_date >= date.today())
        if year:
            members_stmt = members_stmt.where(extract("year", Member.end_date) == year)
        active_members = db.scalar(members_stmt) or 0

        return {
            "overview": {
                "revenue": income_total,
                "investment": investment_total,
                "profit": profit_total,
                "active_members": active_members,
                "attendance_count": attendance_total,
            },
            "charts": {
                "profitTrend": self._monthly_profit(db, year),
                "revenueBars": self._monthly_revenue(db, year),
                "memberChurn": self._member_churn(db),
            },
            "report": self.reports(db=db, month=month, year=year),
        }

    def trainer_dashboard(self, db: Session, trainer_user_id: int) -> dict:
        members = db.scalars(
            select(Member).options(joinedload(Member.user)).where(Member.trainer_id == trainer_user_id)
        ).all()
        member_user_ids = [member.user_id for member in members]
        attendance_count = 0
        if member_user_ids:
            attendance_count = db.scalar(
                select(func.count(Attendance.id)).where(Attendance.user_id.in_(member_user_ids))
            ) or 0
        return {
            "assignedMembers": [
                {
                    "id": member.id,
                    "name": member.user.name,
                    "phone": member.user.phone,
                    "end_date": member.end_date.isoformat(),
                    "plan": member.plan.value,
                }
                for member in members
            ],
            "attendanceCount": attendance_count,
        }

    def member_dashboard(self, db: Session, member_user_id: int) -> dict:
        member = db.scalar(select(Member).where(Member.user_id == member_user_id))
        attendance = db.scalars(
            select(Attendance).where(Attendance.user_id == member_user_id).order_by(Attendance.check_in.desc())
        ).all()
        return {
            "membership": {
                "plan": member.plan.value if member else None,
                "start_date": member.start_date.isoformat() if member else None,
                "end_date": member.end_date.isoformat() if member else None,
                "trainer_id": member.trainer_id if member else None,
                "plan_price": member.plan_price if member else None,
            },
            "attendanceHistory": [
                {
                    "id": item.id,
                    "check_in": item.check_in.isoformat(),
                    "check_out": item.check_out.isoformat() if item.check_out else None,
                    "workout_log": item.workout_log,
                }
                for item in attendance
            ],
        }

    def reports(self, db: Session, month: int | None, year: int | None) -> dict:
        income_total = self._invoice_total(db, month, year)
        investment_total = self._investment_total(db, month, year)
        profit_total = income_total - investment_total
        attendance_total = self._attendance_total(db, month, year)

        members_stmt = select(func.count(Member.id)).where(Member.end_date >= date.today())
        if year:
            members_stmt = members_stmt.where(extract("year", Member.end_date) == year)
        active_members = db.scalar(members_stmt) or 0

        return {
            "active_members": active_members,
            "attendance": attendance_total,
            "revenue": income_total,
            "investment": investment_total,
            "profit": profit_total,
        }

    def _monthly_profit(self, db: Session, year: int | None) -> list[dict]:
        invoice_map = self._monthly_invoice_map(db, year)
        investment_map = self._monthly_investment_map(db, year)
        return [
            {
                "month": month,
                "profit": (invoice_map.get(month, 0.0) - investment_map.get(month, 0.0)),
            }
            for month in range(1, 13)
        ]

    def _monthly_revenue(self, db: Session, year: int | None) -> list[dict]:
        invoice_map = self._monthly_invoice_map(db, year)
        return [{"month": month, "revenue": invoice_map.get(month, 0.0)} for month in range(1, 13)]

    def _member_churn(self, db: Session) -> list[dict]:
        active = db.scalar(select(func.count(Member.id)).where(Member.end_date >= date.today())) or 0
        expired = db.scalar(select(func.count(Member.id)).where(Member.end_date < date.today())) or 0
        return [
            {"name": "Active", "value": active},
            {"name": "Expired", "value": expired},
        ]


dashboard_service = DashboardService()
