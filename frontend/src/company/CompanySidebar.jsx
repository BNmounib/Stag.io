import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import StagioLogo from "../shared/StagioLogo";
import { logout } from "../api/auth";
import "./company.css";
import "../shared/roleSidebar.css";

const items = [
  { label: "Dashboard", path: "/company", icon: "📊" },
  { label: "My Offers", path: "/company/offers", icon: "💼" },
  { label: "Candidates", path: "/company/candidates", icon: "👥" },
  { label: "Notifications", path: "/company/notifications", icon: "🔔" },
  { label: "Profile", path: "/company/profile", icon: "🏢" },
];

export default function CompanySidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <aside className="company-sidebar">
      <div>
        <div className="company-brand">
          <StagioLogo variant="sidebar" subtitle="Company workspace" />
        </div>

        <nav className="company-nav">
          {items.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`company-nav-item ${
                location.pathname === item.path ? "active" : ""
              }`}
            >
              <span className="company-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>

      <button onClick={handleLogout} className="company-logout" style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', textAlign: 'left', width: '100%', padding: '12px 24px', display: 'flex', gap: '12px', alignItems: 'center' }}>
        <span>↩</span>
        <span>Logout</span>
      </button>
    </aside>
  );
}