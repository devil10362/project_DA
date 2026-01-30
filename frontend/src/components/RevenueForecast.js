import React, { useEffect, useState } from "react";
import API from "../services/api";
import { Line } from "react-chartjs-2";

function RevenueForecast() {
  const [chartData, setChartData] = useState(null);

  useEffect(() => {
    API.get("/analytics/revenue-forecast").then((res) => {
      if (!res.data || res.data.length === 0) return;

      setChartData({
        labels: res.data.map(d => d.date),
        datasets: [
          {
            label: "Forecast Revenue (₹)",
            data: res.data.map(d => d.forecast),
            borderColor: "#FF9800",
            borderDash: [6, 6],
            tension: 0.4
          }
        ]
      });
    });
  }, []);

  return (
    <div className="card">
      <h2>Revenue Forecast</h2>
      {chartData && <Line data={chartData} />}
    </div>
  );
}

export default RevenueForecast;
