import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    username: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    setUser({
      ...user,
      [e.target.name]: e.target.value,
    });
  };

  // Handle login form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:8080/api/auth/login",
        user,
        {
          withCredentials: true,
        },
      );

      // Get login response
      const role = response.data.role;

      console.log("Login Response:", response.data);
      console.log("Username:", response.data.username);
      console.log("Role:", role);

      // Show success message
      setMessage(response.data.message || "Login successful");

      // Clear login form
      setUser({
        username: "",
        password: "",
      });

      // Navigate based on user role
      if (role === "ADMIN") {
        navigate("/admin");
      } else if (role === "CUSTOMER") {
        navigate("/products");
      } else {
        setError("Invalid user role");
      }
    } catch (err) {
      console.error("Login Error:", err);

      setError(err.response?.data?.error || "Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>User Login</h2>

        <p>Welcome back! Please login to continue.</p>

        {/* Success Message */}
        {message && <div className="success-message">{message}</div>}

        {/* Error Message */}
        {error && <div className="error-message">{error}</div>}

        {/* Username */}
        <label>Username</label>

        <input
          type="text"
          name="username"
          placeholder="Enter username"
          value={user.username}
          onChange={handleChange}
          required
        />

        {/* Password */}
        <label>Password</label>

        <input
          type="password"
          name="password"
          placeholder="Enter password"
          value={user.password}
          onChange={handleChange}
          required
        />

        {/* Login Button */}
        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}

export default Login;
