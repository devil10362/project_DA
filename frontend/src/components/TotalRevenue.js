import React, { useEffect, useState } from "react";
import API from "../services/api";

function TotalRevenue() {
  const [total, setTotal] = useState(0);

  useEffect(() => {
    API.get("/analytics/total-revenue").then((res) => {
      setTotal(res.data.total_revenue);
    });
  }, []);

  return (
  <div className="card" style={{ marginBottom: "30px", textAlign: "center" }}>
    <h2>Total Revenue</h2>
    <h1>₹ {total.toLocaleString()}</h1>
  </div>
);

}

export default TotalRevenue;
