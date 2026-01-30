import React, { useEffect, useState } from "react";
import API from "../services/api";
import { Line } from "react-chartjs-2";

function MonthlyRevenue({ startDate, endDate }) {
  const [chartData, setChartData] = useState(null);
  const [noData, setNoData] = useState(false);

  useEffect(() => {
    API.get("/analytics/monthly-revenue", {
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
        labels: res.data.map(d => d.month),
        datasets: [
          {
            label: "Monthly Revenue (₹)",
            data: res.data.map(d => d.revenue),
            borderColor: "#2196F3",
            backgroundColor: "rgba(33,150,243,0.2)",
            fill: true,
            tension: 0.4
          }
        ]
      });
    });
  }, [startDate, endDate]);

  return (
    <div className="card">
      <h2>Monthly Revenue</h2>
      {noData && <p className="no-data">No data for selected dates</p>}
      {chartData && <Line data={chartData} />}
    </div>
  );
}

export default MonthlyRevenue;
