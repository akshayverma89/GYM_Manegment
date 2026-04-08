import base64
import io

import qrcode

from app.core.config import settings


class QRService:
    def generate_common_qr(self) -> dict[str, str]:
        target_url = f"{settings.frontend_url}/check-in"
        qr = qrcode.QRCode(box_size=10, border=2)
        qr.add_data(target_url)
        qr.make(fit=True)
        image = qr.make_image(fill_color="black", back_color="white")
        buffer = io.BytesIO()
        image.save(buffer, format="PNG")
        encoded = base64.b64encode(buffer.getvalue()).decode("utf-8")
        return {"url": target_url, "image_base64": f"data:image/png;base64,{encoded}"}


qr_service = QRService()
