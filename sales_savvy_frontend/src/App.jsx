import React from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";

// Customer Components
import Register from "./components/Register";
import Login from "./components/Login";
import CustomerHome from "./pages/CustomerHome";
import OrderHistory from "./pages/OrderHistory";

// Admin Components
import AdminLayout from "./admin/components/AdminLayout";

// Admin Pages
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminProducts from "./admin/pages/AdminProducts";
import AdminUsers from "./admin/pages/AdminUsers";
import AdminBusiness from "./admin/pages/AdminBusiness";

// Navbar styling
const linkStyle = {
  color: "#073653",
  textDecoration: "none",
  fontWeight: "bold",
  fontSize: "17px",
};

function AppContent() {
  const location = useLocation();

  // Hide navbar on customer and admin pages
  const hideNavbar =
    location.pathname === "/products" ||
    location.pathname === "/orders" ||
    location.pathname.startsWith("/admin");

  return (
    <>
      {/* Register and Login Navbar */}
      {!hideNavbar && (
        <nav
          style={{
            padding: "15px",
            backgroundColor: "#20b9dc",
            display: "flex",
            justifyContent: "center",
            gap: "25px",
          }}
        >
          <Link to="/register" style={linkStyle}>
            Register
          </Link>

          <Link to="/login" style={linkStyle}>
            Login
          </Link>
        </nav>
      )}

      <Routes>
        {/* Customer Routes */}
        <Route path="/" element={<Register />} />

        <Route path="/register" element={<Register />} />

        <Route path="/login" element={<Login />} />

        <Route path="/products" element={<CustomerHome />} />

        <Route path="/orders" element={<OrderHistory />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />

          <Route path="products" element={<AdminProducts />} />

          <Route path="users" element={<AdminUsers />} />

          <Route path="business" element={<AdminBusiness />} />
        </Route>
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
