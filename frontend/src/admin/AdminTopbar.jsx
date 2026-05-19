import React from "react";
import { useAdmin } from "../context/AdminContext";
import "../shared/admin.css";

export default function AdminTopbar() {
  const { data, toggleTheme } = useAdmin();

  return (
    <div className="admin-topbar">
      <div className="admin-topbar-welcome">
        <div className="admin-topbar-label">Welcome back,</div>
        <h2 className="admin-topbar-name">Administration</h2>
      </div>

      <div className="admin-topbar-right">
        <button className="admin-icon-btn" onClick={toggleTheme}>
          {data.admin.theme === "dark" ? "☀" : "☾"}
        </button>

        <div className="admin-profile-chip">
          <div className="admin-avatar">A</div>
          <div>
            <div style={{ fontWeight: 800 }}>Admin</div>
            <div style={{ fontSize: 12, color: "#7f8b97" }}>
              Department Head
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}