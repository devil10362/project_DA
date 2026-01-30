import React, { useEffect, useState } from "react";
import API from "../services/api";

function KpiCards() {
  const [kpis, setKpis] = useState({});

  useEffect(() => {
    Promise.all([
      API.get("/analytics/total-orders"),
      API.get("/analytics/average-order-value"),
      API.get("/analytics/best-product"),
      API.get("/analytics/top-category")
    ]).then(([orders, aov, product, category]) => {
      setKpis({
        totalOrders: orders.data.total_orders,
        avgOrderValue: aov.data.average_order_value,
        bestProduct: product.data.product,
        topCategory: category.data.category
      });
    });
  }, []);

  return (
    <div className="kpi-grid">
      <div className="kpi-card">
        <h3>Total Orders</h3>
        <p>{kpis.totalOrders}</p>
      </div>

      <div className="kpi-card">
        <h3>Avg Order Value</h3>
        <p>₹ {kpis.avgOrderValue}</p>
      </div>

      <div className="kpi-card">
        <h3>Best Product</h3>
        <p>{kpis.bestProduct}</p>
      </div>

      <div className="kpi-card">
        <h3>Top Category</h3>
        <p>{kpis.topCategory}</p>
      </div>
    </div>
  );
}

export default KpiCards;
