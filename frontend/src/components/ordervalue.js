import React, { useEffect, useState } from "react";
import API from "../services/api";
import { Bar } from "react-chartjs-2";

function AvgOrderValue() {
  const [data, setData] = useState(null);

  useEffect(() => {
    API.get("/analytics/avg-order-value").then(res => {
      setData({
        labels: res.data.map(d => d.product),
        datasets: [
          {
            label: "Avg Order Value (₹)",
            data: res.data.map(d => d.avg_value),
            backgroundColor: "rgba(156,39,176,0.7)",
            borderRadius: 8
          }
        ]
      });
    });
  }, []);

  return (
    <div className="card">
      <h2>Average Order Value</h2>
      {data && <Bar data={data} />}
    </div>
  );
}

export default AvgOrderValue;
