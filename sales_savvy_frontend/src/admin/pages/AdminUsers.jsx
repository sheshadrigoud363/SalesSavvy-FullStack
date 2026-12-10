import React, { useState } from "react";
import { getUserById, modifyUser } from "../services/adminApi";
import "../css/AdminUsers.css";

function AdminUsers() {
  const [userId, setUserId] = useState("");
  const [user, setUser] = useState(null);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    role: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // SEARCH USER
  const handleSearch = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setUser(null);

    if (!userId || Number(userId) <= 0) {
      setError("Please enter a valid User ID");
      return;
    }

    try {
      setLoading(true);

      const response = await getUserById(Number(userId));

      const userData = response.data;

      setUser(userData);

      setFormData({
        username: userData.username || "",
        email: userData.email || "",
        role:
          typeof userData.role === "string"
            ? userData.role
            : userData.role?.name || "",
      });
    } catch (err) {
      console.error("Search User Error:", err);

      setError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message || "User not found",
      );
    } finally {
      setLoading(false);
    }
  };

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // UPDATE USER
  const handleUpdate = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!user) {
      setError("Please search for a user first");
      return;
    }

    try {
      setLoading(true);

      const updateData = {
        userId: user.user_id ?? user.userId,
        username: formData.username,
        email: formData.email,
        role: formData.role,
      };

      const response = await modifyUser(updateData);

      setMessage("User updated successfully!");

      console.log("Updated User:", response.data);

      if (response.data && typeof response.data === "object") {
        setUser(response.data);
      } else {
        setUser({
          ...user,
          username: formData.username,
          email: formData.email,
          role: formData.role,
        });
      }
    } catch (err) {
      console.error("Update User Error:", err);

      setError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message || "Unable to update user",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-users">
      <h1>User Management</h1>

      <p className="users-subtitle">Search and manage SalesSavvy users.</p>

      {message && <div className="user-success">{message}</div>}
      {error && <div className="user-error">{error}</div>}

      {/* SEARCH USER */}

      <div className="user-search-card">
        <h2>Search User</h2>

        <form onSubmit={handleSearch}>
          <label>User ID</label>

          <input
            type="number"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="Enter User ID"
            min="1"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Searching..." : "Search User"}
          </button>
        </form>
      </div>

      {/* USER DETAILS */}

      {user && (
        <div className="user-details-card">
          <h2>User Details</h2>

          <form onSubmit={handleUpdate}>
            <label>Username</label>

            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
            />

            <label>Email</label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Role</label>

            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="">Select Role</option>
              <option value="CUSTOMER">CUSTOMER</option>
              <option value="ADMIN">ADMIN</option>
            </select>

            <button type="submit" disabled={loading}>
              {loading ? "Updating..." : "Update User"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
