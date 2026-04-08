from datetime import date

from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy import select
from sqlalchemy.orm import joinedload

from app.core.config import settings
from app.db.session import SessionLocal
from app.models.member import Member
from app.services.email import email_service


class SchedulerService:
    def __init__(self) -> None:
        self.scheduler = BackgroundScheduler()
        self.started = False

    def start(self) -> None:
        if self.started:
            return
        self.scheduler.add_job(self.send_expiry_alerts, "interval", hours=24, id="membership-alerts", replace_existing=True)
        self.scheduler.start()
        self.started = True

    def shutdown(self) -> None:
        if self.started:
            self.scheduler.shutdown(wait=False)
            self.started = False

    def send_expiry_alerts(self) -> None:
        with SessionLocal() as db:
            members = db.scalars(select(Member).options(joinedload(Member.user))).unique().all()
            today = date.today()
            for member in members:
                days_left = (member.end_date - today).days
                if days_left == 4:
                    self._send_member_alert(member)
                if days_left == 1:
                    self._send_owner_alert(member)

    def _send_member_alert(self, member: Member) -> None:
        html = email_service.render(
            "expiry_alert.html",
            {
                "member_name": member.user.name,
                "end_date": member.end_date.isoformat(),
                "recipient_type": "member",
                "gym_name": settings.gym_name,
            },
        )
        email_service.send(
            subject="Membership Expiry Reminder",
            recipients=[member.user.email],
            html_body=html,
        )

    def _send_owner_alert(self, member: Member) -> None:
        html = email_service.render(
            "expiry_alert.html",
            {
                "member_name": member.user.name,
                "end_date": member.end_date.isoformat(),
                "recipient_type": "owner",
                "gym_name": settings.gym_name,
            },
        )
        email_service.send(
            subject="Owner Expiry Alert",
            recipients=[settings.owner_alert_email],
            html_body=html,
        )


scheduler_service = SchedulerService()
