from pydantic import BaseModel
from datetime import date

# Base schema (shared fields)
class SalesBase(BaseModel):
    product_name: str
    category: str
    quantity: int
    price: float
    sale_date: date


# Schema for creating sales (POST request)
class SalesCreate(SalesBase):
    pass


# Schema for response (GET request)
class SalesResponse(SalesBase):
    id: int

    class Config:
        from_attributes = True
