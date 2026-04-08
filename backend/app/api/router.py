from fastapi import APIRouter

from app.api.routes import attendance, auth, dashboard, finance, members, qr, trainers

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(members.router, prefix="/members", tags=["members"])
api_router.include_router(trainers.router, prefix="/trainers", tags=["trainers"])
api_router.include_router(attendance.router, prefix="/attendance", tags=["attendance"])
api_router.include_router(finance.router, prefix="/finance", tags=["finance"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
api_router.include_router(qr.router, prefix="/qr", tags=["qr"])
