import React, { useEffect, useState } from "react";
import { getOverallBusiness } from "../services/adminApi";
import "../css/AdminDashboard.css";

function AdminDashboard() {
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchBusiness();
  }, []);

  const fetchBusiness = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getOverallBusiness();

      console.log("Overall Business:", response.data);

      setBusiness(response.data);
    } catch (err) {
      console.error("Business API Error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Unable to load business report",
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <h3 className="dashboard-message">Loading dashboard...</h3>;
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <p>{String(error)}</p>
        <button onClick={fetchBusiness}>Retry</button>
      </div>
    );
  }

  const totalBusiness =
    business?.totalBusiness ?? business?.total_business ?? 0;

  const categorySales =
    business?.categorySales ?? business?.category_sales ?? {};

  const totalSales =
    business?.totalSales ?? business?.total_sales ?? "Not provided";

  return (
    <div className="admin-dashboard">
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome to SalesSavvy Admin Panel</p>
        </div>

        <button onClick={fetchBusiness} className="refresh-button">
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="dashboard-cards">
        <div className="dashboard-card">
          <h3>Overall Business</h3>
          <h2>₹{Number(totalBusiness).toLocaleString("en-IN")}</h2>
          <p>Total successful business amount</p>
        </div>

        <div className="dashboard-card">
          <h3>Total Sales</h3>
          <h2>{totalSales}</h2>
          <p>Sales count, if provided by backend</p>
        </div>
      </div>

      {/* Category Sales */}
      <div className="category-section">
        <h2>Category-wise Sales</h2>

        {Object.keys(categorySales).length === 0 ? (
          <p>No category sales available.</p>
        ) : (
          <div className="category-list">
            {Object.entries(categorySales).map(([category, amount]) => (
              <div className="category-item" key={category}>
                <span>{category}</span>
                <strong>₹{Number(amount).toLocaleString("en-IN")}</strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
