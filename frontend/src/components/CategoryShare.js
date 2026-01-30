import React, { useEffect, useState } from "react";
import API from "../services/api";
import { Doughnut } from "react-chartjs-2";

function CategoryShare() {
  const [data, setData] = useState(null);

  useEffect(() => {
    API.get("/analytics/revenue-by-category").then(res => {
      setData({
        labels: res.data.map(d => d.category),
        datasets: [
          {
            data: res.data.map(d => d.revenue),
            backgroundColor: [
              "#4CAF50",
              "#FF9800",
              "#2196F3"
            ]
          }
        ]
      });
    });
  }, []);

  return (
    <div className="card">
      <h2>Revenue Contribution by Category</h2>
      {data && <Doughnut data={data} />}
    </div>
  );
}

export default CategoryShare;
