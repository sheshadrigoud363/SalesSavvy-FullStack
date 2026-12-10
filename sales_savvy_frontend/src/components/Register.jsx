import React, { useState } from "react";
import axios from "axios";
import "./Register.css"; // Import the CSS file for styling

function Register() {
  const [user, setUser] = useState({
    username: "",
    email: "",
    password: "",
    role: "CUSTOMER",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Handle input changes
  const handleChange = (e) => {
    setUser({
      ...user,
      [e.target.name]: e.target.value,
    });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    try {
      const response = await axios.post(
        "http://localhost:8080/api/users/register",
        user,
      );

      setMessage(response.data.message);

      // Clear form after successful registration
      setUser({
        username: "",
        email: "",
        password: "",
        role: "CUSTOMER",
      });
    } catch (err) {
      setError(
        err.response?.data?.error || "Registration failed. Please try again.",
      );
    }
  };

  return (
    <div className="register-container">
      <form className="register-form" onSubmit={handleSubmit}>
        <h2>User Registration</h2>

        <p>Create your new account</p>

        {message && <div className="success-message">{message}</div>}

        {error && <div className="error-message">{error}</div>}

        <label>Username</label>
        <input
          type="text"
          name="username"
          placeholder="Enter username"
          value={user.username}
          onChange={handleChange}
          required
        />

        <label>Email</label>
        <input
          type="email"
          name="email"
          placeholder="Enter email"
          value={user.email}
          onChange={handleChange}
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          placeholder="Enter password"
          value={user.password}
          onChange={handleChange}
          required
        />

        <label>Role</label>
        <select name="role" value={user.role} onChange={handleChange}>
          <option value="CUSTOMER">CUSTOMER</option>
          <option value="ADMIN">ADMIN</option>
        </select>

        <button type="submit">Register</button>
      </form>
    </div>
  );
}

export default Register;
