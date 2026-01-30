import React, { useEffect, useState } from "react";
import API from "../services/api";
import { Bar } from "react-chartjs-2";

function TopProducts({ startDate, endDate }) {
  const [chartData, setChartData] = useState(null);
  const [noData, setNoData] = useState(false);

  useEffect(() => {
    API.get("/analytics/top-products", {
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
        labels: res.data.map(d => d.product_name),
        datasets: [
          {
            label: "Units Sold",
            data: res.data.map(d => d.total_sold),
            backgroundColor: "#AB47BC"
          }
        ]
      });
    });
  }, [startDate, endDate]);

  return (
    <div className="card">
      <h2>Top Products</h2>
      {noData && <p className="no-data">No data for selected dates</p>}
      {chartData && <Bar data={chartData} />}
    </div>
  );
}

export default TopProducts;
