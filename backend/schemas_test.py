from schemas import SalesCreate
from datetime import date

sale = SalesCreate(
    product_name="Laptop",
    category="Electronics",
    quantity=2,
    price=80000,
    sale_date=date.today()
)

print(sale)
