import React from "react";
import { useNavigate } from "react-router-dom";
import { useCompany } from "../context/CompanyContext";
import "./company.css";

export default function CompanyTopbar() {
  const navigate = useNavigate();
  const { company, toggleTheme, stats, unreadNotificationCount } = useCompany();

  return (
    <div className="company-topbar">
      <div className="company-topbar-left">
        <p>Welcome Back,</p>
        <h2>{company?.name || "Company"}</h2>
      </div>
      <div className="company-topbar-right">
        <div className="notification-bell-wrapper">
          <button className="company-icon-btn" onClick={() => navigate("/company/notifications")} title="Notifications">
            🔔
          </button>
          {unreadNotificationCount > 0 && <span className="notification-red-dot" />}
        </div>
        <button className="company-icon-btn" onClick={toggleTheme} title="Toggle theme">
          {company?.theme === "dark" ? "☀" : "☾"}
        </button>
        <button className="company-profile-chip" onClick={() => navigate("/company/profile")}>
          <div className="company-avatar">
            {company?.logo ? <img src={company.logo} alt={company.name} /> : (company?.name?.charAt(0) || "C")}
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontWeight: 800 }}>{company?.name || "Company"}</div>
            <div style={{ fontSize: 12, color: "#7f8b97" }}>{company?.sector || "Industry"}</div>
          </div>
        </button>
      </div>
    </div>
  );
}
