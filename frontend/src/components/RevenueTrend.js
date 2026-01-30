import React, { useEffect, useState } from "react";
import API from "../services/api";
import { Line } from "react-chartjs-2";

function RevenueTrend({ startDate, endDate }) {
  const [chartData, setChartData] = useState(null);
  const [noData, setNoData] = useState(false);

  useEffect(() => {
    API.get("/analytics/revenue-trend", {
      params: {
        ...(startDate && { start_date: startDate }),
        ...(endDate && { end_date: endDate })
      }
    }).then((res) => {
      if (!res.data || res.data.length === 0) {
        setNoData(true);
        setChartData(null);
        return;
      }

      setNoData(false);
      setChartData({
        labels: res.data.map(d => d.date),
        datasets: [
          {
            label: "Revenue (₹)",
            data: res.data.map(d => d.revenue),
            borderColor: "#4CAF50",
            backgroundColor: "rgba(76,175,80,0.2)",
            fill: true,
            tension: 0.4
          }
        ]
      });
    });
  }, [startDate, endDate]);

  return (
    <div className="card">
      <h2>Revenue Trend</h2>
      {noData && <p className="no-data">No data for selected dates</p>}
      {chartData && <Line data={chartData} />}
    </div>
  );
}

export default RevenueTrend;
