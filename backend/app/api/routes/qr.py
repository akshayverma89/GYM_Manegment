from fastapi import APIRouter, Depends

from app.api.deps import require_roles
from app.models.user import Role, User
from app.services.qr import qr_service

router = APIRouter()


@router.get("/common")
def common_qr(
    _: User = Depends(require_roles(Role.owner)),
) -> dict[str, str]:
    return qr_service.generate_common_qr()
