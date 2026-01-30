import React, { useState } from "react";
import "./AdvancedDateFilter.css";

function AdvancedDateFilter({ onApply }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const applyFilter = () => {
  if (!startDate || !endDate) return;

  if (startDate > endDate) {
    alert("Start date cannot be after end date");
    return;
  }

  onApply(startDate, endDate); 
};

  return (
    <div className="date-filter">
      <input
        type="date"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
      />

      <input
        type="date"
        value={endDate}
        onChange={(e) => setEndDate(e.target.value)}
      />

      {/* ✅ Improvement 2: disable until valid */}
      <button
        onClick={applyFilter}
        disabled={!startDate || !endDate}
      >
        Apply
      </button>
    </div>
  );
}

export default AdvancedDateFilter;
