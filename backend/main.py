from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
from datetime import date, timedelta

import models
import schemas
from database import engine, SessionLocal


# Create tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Data Analytics API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# DB Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Root
@app.get("/")
def root():
    return {"message": "Data Analytics API is running"}

# Create sale
@app.post("/sales", response_model=schemas.SalesResponse)
def create_sale(sale: schemas.SalesCreate, db: Session = Depends(get_db)):
    db_sale = models.Sales(**sale.dict())
    db.add(db_sale)
    db.commit()
    db.refresh(db_sale)
    return db_sale

# Get sales (with date filter)
@app.get("/sales")
def get_sales(
    start_date: date | None = None,
    end_date: date | None = None,
    db: Session = Depends(get_db)
):
    query = "SELECT * FROM sales WHERE 1=1"
    params = {}

    if start_date:
        query += " AND sale_date >= :start_date"
        params["start_date"] = start_date

    if end_date:
        query += " AND sale_date <= :end_date"
        params["end_date"] = end_date

    result = db.execute(text(query), params).fetchall()

    return [
        {
            "id": row.id,
            "product_name": row.product_name,
            "category": row.category,
            "quantity": row.quantity,
            "price": row.price,
            "sale_date": row.sale_date
        }
        for row in result
    ]

# Total revenue
@app.get("/analytics/total-revenue")
def total_revenue(db: Session = Depends(get_db)):
    result = db.execute(
        text("SELECT SUM(quantity * price) FROM sales")
    ).fetchone()

    return {"total_revenue": result[0] or 0}

# Revenue by category
@app.get("/analytics/revenue-by-category")
def revenue_by_category(db: Session = Depends(get_db)):
    result = db.execute(
        text("""
            SELECT category, SUM(quantity * price) AS revenue
            FROM sales
            GROUP BY category
        """)
    ).fetchall()

    return [{"category": row[0], "revenue": row[1]} for row in result]

# Top products
@app.get("/analytics/top-products")
def top_products(db: Session = Depends(get_db)):
    result = db.execute(
        text("""
            SELECT product_name, SUM(quantity) AS total_sold
            FROM sales
            GROUP BY product_name
            ORDER BY total_sold DESC
            LIMIT 5
        """)
    ).fetchall()

    return [{"product_name": row[0], "total_sold": row[1]} for row in result]

# Daily revenue trend
@app.get("/analytics/revenue-trend")
def revenue_trend(db: Session = Depends(get_db)):
    result = db.execute(
        text("""
            SELECT sale_date, SUM(quantity * price) AS revenue
            FROM sales
            GROUP BY sale_date
            ORDER BY sale_date
        """)
    ).fetchall()

    return [{"date": row[0], "revenue": row[1]} for row in result]

# Monthly revenue trend (with date filter)
@app.get("/analytics/monthly-revenue")
def monthly_revenue(
    start_date: date | None = None,
    end_date: date | None = None,
    db: Session = Depends(get_db)
):
    query = """
        SELECT 
            DATE_FORMAT(sale_date, '%Y-%m') AS month,
            SUM(quantity * price) AS revenue
        FROM sales
        WHERE 1=1
    """
    params = {}

    if start_date:
        query += " AND sale_date >= :start_date"
        params["start_date"] = start_date

    if end_date:
        query += " AND sale_date <= :end_date"
        params["end_date"] = end_date

    query += " GROUP BY month ORDER BY month"

    result = db.execute(text(query), params).fetchall()

    return [{"month": row[0], "revenue": row[1]} for row in result]

# Average order value per product
@app.get("/analytics/avg-order-value")
def avg_order_value(db: Session = Depends(get_db)):
    result = db.execute(
        text("""
            SELECT product_name,
                   AVG(quantity * price) AS avg_value
            FROM sales
            GROUP BY product_name
        """)
    ).fetchall()

    return [{"product": row[0], "avg_value": row[1]} for row in result]

# KPI: total orders
@app.get("/analytics/total-orders")
def total_orders(db: Session = Depends(get_db)):
    result = db.execute(text("SELECT COUNT(*) FROM sales")).fetchone()
    return {"total_orders": result[0]}

# KPI: average order value
@app.get("/analytics/average-order-value")
def average_order_value(db: Session = Depends(get_db)):
    result = db.execute(
        text("SELECT AVG(quantity * price) FROM sales")
    ).fetchone()

    return {"average_order_value": round(result[0] or 0, 2)}

# KPI: best product
@app.get("/analytics/best-product")
def best_product(db: Session = Depends(get_db)):
    result = db.execute(
        text("""
            SELECT product_name, SUM(quantity) AS total_sold
            FROM sales
            GROUP BY product_name
            ORDER BY total_sold DESC
            LIMIT 1
        """)
    ).fetchone()

    return {
        "product": result[0] if result else None,
        "total_sold": result[1] if result else 0
    }

# KPI: top category
@app.get("/analytics/top-category")
def top_category(db: Session = Depends(get_db)):
    result = db.execute(
        text("""
            SELECT category, SUM(quantity * price) AS revenue
            FROM sales
            GROUP BY category
            ORDER BY revenue DESC
            LIMIT 1
        """)
    ).fetchone()

    return {
        "category": result[0] if result else None,
        "revenue": result[1] if result else 0
    }

# Revenue forecast (moving average)
@app.get("/analytics/revenue-forecast")
def revenue_forecast(
    window: int = 3,
    days: int = 7,
    db: Session = Depends(get_db)
):
    result = db.execute(
        text("""
            SELECT sale_date, SUM(quantity * price) AS revenue
            FROM sales
            GROUP BY sale_date
            ORDER BY sale_date
        """)
    ).fetchall()

    if not result:
        return []

    revenues = [row[1] for row in result]
    last_date = result[-1][0]
    window = min(window, len(revenues))

    forecasts = []

    for _ in range(days):
        avg = sum(revenues[-window:]) / window
        last_date += timedelta(days=1)
        revenues.append(avg)

        forecasts.append({
            "date": last_date.strftime("%Y-%m-%d"),
            "forecast": round(avg, 2)
        })

    return forecasts
