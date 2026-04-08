import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape

from app.core.config import settings

templates_dir = Path(__file__).resolve().parent.parent / "templates"
jinja_env = Environment(
    loader=FileSystemLoader(templates_dir),
    autoescape=select_autoescape(["html"]),
)


class EmailService:
    def render(self, template_name: str, context: dict) -> str:
        return jinja_env.get_template(template_name).render(**context)

    def send(self, subject: str, recipients: list[str], html_body: str) -> None:
        if not settings.smtp_username or not settings.smtp_password or not settings.mail_from:
            return

        message = MIMEMultipart("alternative")
        message["Subject"] = subject
        message["From"] = f"{settings.mail_from_name} <{settings.mail_from}>"
        message["To"] = ", ".join(recipients)
        message.attach(MIMEText(html_body, "html"))

        with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
            server.starttls()
            server.login(settings.smtp_username, settings.smtp_password)
            server.sendmail(settings.mail_from, recipients, message.as_string())


email_service = EmailService()
