import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import StagioLogo from "../shared/StagioLogo";
import { logout } from "../api/auth";
import "../shared/admin.css";
import "../shared/roleSidebar.css";

const items = [
  { label: "Dashboard", path: "/admin", icon: "🛡️" },
  { label: "Students", path: "/admin/students", icon: "🎓" },
  { label: "Companies", path: "/admin/companies", icon: "🏢" },
  { label: "Validations", path: "/admin/validations", icon: "✅" },
  { label: "Statistics", path: "/admin/statistics", icon: "📈" },
];

export default function AdminSidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <aside className="admin-sidebar">
      <div>
        <div className="admin-brand">
          <StagioLogo variant="sidebar" subtitle="Administration" />
        </div>

        <nav className="admin-nav">
          {items.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className={`admin-nav-item ${
                location.pathname === item.path ? "active" : ""
              }`}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>

      <button onClick={handleLogout} className="admin-logout" style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textAlign: 'left', width: '100%', padding: '12px 24px', display: 'flex', gap: '12px', alignItems: 'center' }}>
        ↩ Log out
      </button>
    </aside>
  );
}