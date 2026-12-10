import React, { useState } from "react";

import {
  getDailyBusiness,
  getMonthlyBusiness,
  getYearlyBusiness,
  getOverallBusiness,
} from "../services/adminApi";

import "../css/AdminBusiness.css";

function AdminBusiness() {
  const [reportType, setReportType] = useState("overall");

  const [date, setDate] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // FETCH BUSINESS REPORT
  const fetchReport = async (e) => {
    if (e) e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");
    setReport(null);

    try {
      let response;

      if (reportType === "daily") {
        if (!date) {
          setError("Please select a date");
          return;
        }

        response = await getDailyBusiness(date);
      } else if (reportType === "monthly") {
        if (!month || !year) {
          setError("Please select month and year");
          return;
        }

        response = await getMonthlyBusiness(Number(month), Number(year));
      } else if (reportType === "yearly") {
        if (!year) {
          setError("Please select year");
          return;
        }

        response = await getYearlyBusiness(Number(year));
      } else {
        response = await getOverallBusiness();
      }

      console.log("Business Report:", response.data);

      setReport(response.data);

      if (!response.data || Object.keys(response.data).length === 0) {
        setMessage("No business data available for this period.");
      }
    } catch (err) {
      console.error("Business Report Error:", err);

      setError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message || "Unable to fetch business report",
      );
    } finally {
      setLoading(false);
    }
  };

  // GET TOTAL BUSINESS
  const totalBusiness = report?.totalBusiness ?? report?.total_business ?? 0;

  // GET CATEGORY SALES
  const categorySales = report?.categorySales ?? report?.category_sales ?? {};

  return (
    <div className="admin-business">
      <div className="business-heading">
        <div>
          <h1>Business Reports</h1>
          <p>View SalesSavvy business performance.</p>
        </div>
      </div>

      {/* REPORT TYPE */}

      <div className="business-filter-card">
        <h2>Select Report</h2>

        <div className="report-tabs">
          <button
            className={reportType === "overall" ? "selected" : ""}
            onClick={() => {
              setReportType("overall");
              setReport(null);
              setError("");
              setMessage("");
            }}
          >
            Overall
          </button>

          <button
            className={reportType === "daily" ? "selected" : ""}
            onClick={() => {
              setReportType("daily");
              setReport(null);
              setError("");
              setMessage("");
            }}
          >
            Daily
          </button>

          <button
            className={reportType === "monthly" ? "selected" : ""}
            onClick={() => {
              setReportType("monthly");
              setReport(null);
              setError("");
              setMessage("");
            }}
          >
            Monthly
          </button>

          <button
            className={reportType === "yearly" ? "selected" : ""}
            onClick={() => {
              setReportType("yearly");
              setReport(null);
              setError("");
              setMessage("");
            }}
          >
            Yearly
          </button>
        </div>

        {/* DATE FILTER */}

        <form onSubmit={fetchReport}>
          {reportType === "daily" && (
            <>
              <label>Select Date</label>

              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </>
          )}

          {reportType === "monthly" && (
            <>
              <label>Select Month</label>

              <select
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                required
              >
                <option value="">Choose Month</option>
                <option value="1">January</option>
                <option value="2">February</option>
                <option value="3">March</option>
                <option value="4">April</option>
                <option value="5">May</option>
                <option value="6">June</option>
                <option value="7">July</option>
                <option value="8">August</option>
                <option value="9">September</option>
                <option value="10">October</option>
                <option value="11">November</option>
                <option value="12">December</option>
              </select>

              <label>Select Year</label>

              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                min="2000"
                required
              />
            </>
          )}

          {reportType === "yearly" && (
            <>
              <label>Select Year</label>

              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                min="2000"
                required
              />
            </>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Loading..." : "Generate Report"}
          </button>
        </form>

        {reportType === "overall" && (
          <button
            className="overall-button"
            onClick={fetchReport}
            disabled={loading}
          >
            {loading ? "Loading..." : "View Overall Report"}
          </button>
        )}
      </div>

      {/* ERROR AND SUCCESS */}

      {error && <div className="business-error">{String(error)}</div>}

      {message && <div className="business-message">{message}</div>}

      {/* REPORT RESULT */}

      {report && (
        <div className="business-result">
          <h2>Report Result</h2>

          <div className="business-summary-card">
            <h3>Total Business</h3>

            <h1>₹{Number(totalBusiness).toLocaleString("en-IN")}</h1>
          </div>

          {/* CATEGORY SALES */}

          <div className="category-report">
            <h2>Category-wise Sales</h2>

            {Object.keys(categorySales).length === 0 ? (
              <p>No category sales available.</p>
            ) : (
              <div className="category-report-list">
                {Object.entries(categorySales).map(([category, amount]) => (
                  <div className="category-report-item" key={category}>
                    <span>{category}</span>

                    <strong>₹{Number(amount).toLocaleString("en-IN")}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* COMPLETE RESPONSE */}

          <details className="raw-report">
            <summary>View complete report data</summary>

            <pre>{JSON.stringify(report, null, 2)}</pre>
          </details>
        </div>
      )}
    </div>
  );
}

export default AdminBusiness;
