import React, { useState } from "react";

function DateFilter({ onApply }) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const applyFilter = () => {
    if (!startDate || !endDate) {
      alert("Please select both dates");
      return;
    }

    if (startDate > endDate) {
      alert("Start date cannot be after end date");
      return;
    }

    // ✅ Already in YYYY-MM-DD format
    onApply(startDate, endDate);
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      <input
        type="date"
        value={startDate}
        onChange={(e) => setStartDate(e.target.value)}
      />

      <input
        type="date"
        value={endDate}
        onChange={(e) => setEndDate(e.target.value)}
        style={{ marginLeft: "10px" }}
      />

      <button onClick={applyFilter} style={{ marginLeft: "10px" }}>
        Apply
      </button>
    </div>
  );
}

export default DateFilter;
