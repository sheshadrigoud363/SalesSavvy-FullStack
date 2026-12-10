import React from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import "../css/AdminLayout.css";

function AdminLayout() {
  const location = useLocation();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin",
    },
    {
      name: "Products",
      path: "/admin/products",
    },
    {
      name: "Users",
      path: "/admin/users",
    },
    {
      name: "Business Reports",
      path: "/admin/business",
    },
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <h2 className="admin-logo">SalesSavvy</h2>

        <p className="admin-panel-title">ADMIN PANEL</p>

        <nav className="admin-menu">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={
                location.pathname === item.path
                  ? "admin-menu-link active"
                  : "admin-menu-link"
              }
            >
              {item.name}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-header">
          <h2>Admin Dashboard</h2>
          <span>Administrator</span>
        </header>

        <section className="admin-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default AdminLayout;
