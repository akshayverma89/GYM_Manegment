from datetime import date

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.finance import Invoice
from app.models.member import Member
from app.services.email import email_service


class InvoiceService:
    def create_membership_invoice(self, db: Session, member: Member, amount: float, details: str) -> Invoice:
        invoice = Invoice(member_id=member.id, amount=amount, date=date.today(), details=details)
        db.add(invoice)
        db.commit()
        db.refresh(invoice)
        return invoice

    def send_invoice_email(self, member: Member, invoice: Invoice) -> None:
        html = email_service.render(
            "invoice.html",
            {
                "gym_name": settings.gym_name,
                "member_name": member.user.name,
                "member_email": member.user.email,
                "amount": invoice.amount,
                "details": invoice.details,
                "invoice_date": invoice.date.isoformat(),
                "expiry_date": member.end_date.isoformat(),
            },
        )
        recipients = [member.user.email]
        if settings.owner_alert_email:
            recipients.append(settings.owner_alert_email)
        email_service.send(
            subject=f"{settings.gym_name} Membership Invoice",
            recipients=recipients,
            html_body=html,
        )


invoice_service = InvoiceService()
