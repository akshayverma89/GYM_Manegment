from datetime import date

from pydantic import BaseModel, ConfigDict, Field


class RevenueRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    amount: float = Field(gt=0)
    date: date


class InvestmentCreate(BaseModel):
    amount: float = Field(gt=0)
    description: str = Field(min_length=3, max_length=255)
    date: date


class InvestmentRead(InvestmentCreate):
    model_config = ConfigDict(from_attributes=True)

    id: int
