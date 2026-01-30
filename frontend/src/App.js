import React, { useState, useRef } from "react";
import jsPDF from "jspdf";
import API from "./services/api";
import { exportToCSV } from "./utils/exportCSV";

import AdvancedDateFilter from "./components/AdvancedDateFilter";
import KpiCards from "./components/KpiCards";
import TotalRevenue from "./components/TotalRevenue";
import RevenueTrend from "./components/RevenueTrend";
import MonthlyRevenue from "./components/MonthlyRevenue";
import RevenueByCategory from "./components/RevenueByCategory";
import TopProducts from "./components/TopProducts";
import RevenueForecast from "./components/RevenueForecast";

import "./App.css";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Tooltip,
  Legend
);

function App() {
  const [dates, setDates] = useState({
    startDate: "",
    endDate: ""
  });

  const dashboardRef = useRef(null);
  const [darkMode, setDarkMode] = useState(false);

  // 📄 PDF download
  const downloadPDF = async () => {
    const html2canvas = (await import("html2canvas")).default;
    const input = dashboardRef.current;

    html2canvas(input, { scale: 2 }).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save("analytics-dashboard.pdf");
    });
  };

  // 📥 CSV download
  const downloadCSV = () => {
    API.get("/sales", {
      params: {
        start_date: dates.startDate,
        end_date: dates.endDate
      }
    }).then((res) => {
      exportToCSV("sales-data.csv", res.data);
    });
  };

  return (
    <div
      className={`container ${darkMode ? "dark" : ""}`}
      ref={dashboardRef}
    >
      <h1>📊 Data Analytics Dashboard</h1>

      {/* ✅ DATE FILTER */}
      <AdvancedDateFilter
        onApply={(start, end) =>
          setDates({ startDate: start, endDate: end })
        }
      />

      {/* ACTION BUTTONS */}
      <div style={{ marginBottom: "20px" }}>
        <button onClick={downloadPDF}>📄 Download PDF</button>
        <button onClick={downloadCSV} style={{ marginLeft: "10px" }}>
          📥 Download CSV
        </button>
      </div>

      <button
        onClick={() => setDarkMode(!darkMode)}
        style={{ marginBottom: "20px" }}
      >
        {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
      </button>

      {/* KPI SECTION */}
      <KpiCards />

      <TotalRevenue />

      {/* CHARTS */}
      <RevenueTrend
        startDate={dates.startDate}
        endDate={dates.endDate}
      />

      <MonthlyRevenue
        startDate={dates.startDate}
        endDate={dates.endDate}
      />

      <div className="grid">
        <RevenueByCategory
          startDate={dates.startDate}
          endDate={dates.endDate}
        />

        <TopProducts
          startDate={dates.startDate}
          endDate={dates.endDate}
        />
      </div>

      <RevenueForecast />
    </div>
  );
}

export default App;
