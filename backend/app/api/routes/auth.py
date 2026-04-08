from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_authenticated_user, get_db
from app.core.config import settings
from app.core.security import create_access_token, verify_password
from app.models.user import Role, User
from app.schemas.auth import LoginRequest, TokenResponse
from app.schemas.user import UserRead

router = APIRouter()


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    stmt = select(User)
    if payload.role == Role.owner:
        stmt = stmt.where(User.unique_id == payload.identifier, User.role == Role.owner)
    else:
        stmt = stmt.where(User.phone == payload.identifier, User.role == payload.role)

    user = db.scalar(stmt)
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    token = create_access_token(
        subject=str(user.id),
        expires_delta=timedelta(minutes=settings.access_token_expire_minutes),
    )
    return TokenResponse(access_token=token, user=UserRead.model_validate(user))


@router.get("/me", response_model=UserRead)
def me(current_user: User = Depends(get_authenticated_user)) -> UserRead:
    return UserRead.model_validate(current_user)
