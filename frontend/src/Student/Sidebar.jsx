import React from "react";
import { Link, useLocation } from "react-router-dom";
import StagioLogo from "../shared/StagioLogo";
import { logout } from "../api/auth";
import { useNavigate } from "react-router-dom";
import "./Sidebar.css";
import "../shared/roleSidebar.css";

const items = [
  { label: "Dashboard", path: "/student", icon: "🏠" },
  { label: "Offers", path: "/student/offers", icon: "💼" },
  { label: "Application", path: "/student/application", icon: "📝" },
  { label: "Notification", path: "/student/notification", icon: "🔔" },
  { label: "Profile", path: "/student/profile-preview", icon: "👤" },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed", error);
    }
    navigate("/");
  };

  return (
    <aside className="sdbar-wrap">
      <div>
        <div className="sdbar-brand">
          <StagioLogo variant="sidebar" subtitle="Student workspace" />
        </div>

        <nav className="sdbar-nav">
          {items.map((item) => {
            const active = location.pathname === item.path;

            return (
              <Link
                key={item.label}
                to={item.path}
                className={`sdbar-link ${active ? "active" : ""}`}
              >
                <span className="sdbar-link-icon">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <button onClick={handleLogout} className="sdbar-logout" style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%' }}>
        ↩ Log out
      </button>
    </aside>
  );
}