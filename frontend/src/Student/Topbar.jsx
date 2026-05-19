import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile, getNotifications } from "../api/student";
import { getTheme, toggleTheme } from "./store";
import "./Topbar.css";

export default function Topbar() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({});
  const [theme, setThemeState] = useState(getTheme());
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("stagio_token");
      const role = localStorage.getItem("stagio_role");
      if (!token || role !== "student") return;

      try {
        const [profileData, notifs] = await Promise.all([
          getProfile().catch(() => ({})),
          getNotifications().catch(() => [])
        ]);
        setProfile(profileData);
        setUnread(Array.isArray(notifs) ? notifs.filter((n) => !(n.read_status ?? n.read)).length : 0);
      } catch (error) {
        console.error("Failed to fetch topbar data", error);
      }
    };

    fetchData();

    const syncTheme = () => {
      setThemeState(getTheme());
    };
    
    const refreshProfile = () => fetchData();
    const refreshNotifications = () => fetchData();

    window.addEventListener("stagio:update", syncTheme);
    window.addEventListener("stagio:profileUpdated", refreshProfile);
    window.addEventListener("stagio:notificationsUpdated", refreshNotifications);

    return () => {
      window.removeEventListener("stagio:update", syncTheme);
      window.removeEventListener("stagio:profileUpdated", refreshProfile);
      window.removeEventListener("stagio:notificationsUpdated", refreshNotifications);
    };
  }, []);

  const avatarFallback = (profile.fullName || "U").charAt(0).toUpperCase();

  return (
    <div className="tpbar-wrap">
      <div className="tpbar-greeting">
        <span>Welcome Back,</span>
        <h2>{profile.fullName || "Student"}</h2>
      </div>

      <div className="tpbar-actions">
        <div className="notification-bell-wrapper">
          <button className="tpbar-icon-btn tpbar-notify" onClick={() => navigate("/student/notification")} title="Notifications">
            🔔
          </button>
          {unread > 0 && <span className="notification-red-dot" />}
        </div>

        <button
          className="tpbar-icon-btn"
          onClick={() => setThemeState(toggleTheme())}
          title="Toggle theme"
        >
          {theme === "dark" ? "☀" : "☾"}
        </button>

        <button className="tpbar-profile" onClick={() => navigate("/student/profile-preview")} title="Profile">
          <div className="tpbar-avatar">
            {profile.photo ? <img src={profile.photo} alt={profile.fullName} /> : <span>{avatarFallback}</span>}
          </div>
          <strong>{profile.fullName || "Student"}</strong>
        </button>
      </div>
    </div>
  );
}
