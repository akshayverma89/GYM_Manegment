from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class AttendanceActionRequest(BaseModel):
    phone: str = Field(min_length=10, max_length=20)
    password: str = Field(min_length=6, max_length=128)
    workout_log: str | None = None
    latitude: float = Field(..., ge=-90, le=90, description="User latitude from GPS")
    longitude: float = Field(..., ge=-180, le=180, description="User longitude from GPS")
    accuracy: float = Field(..., ge=0, description="GPS accuracy radius in meters")


class AttendanceRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    role: str = "member"
    check_in: datetime
    check_out: datetime | None = None
    workout_log: str | None = None
    distance: float | None = None
    accuracy: float | None = None
    message: str | None = None
