import React from "react";
import "./stagioLogo.css";

export default function StagioLogo({
  variant = "sidebar",
  subtitle = "",
  clickable = false,
  onClick,
}) {
  return (
    <button
      type="button"
      className={`stagio-logo stagio-logo-${variant} ${
        clickable ? "clickable" : ""
      }`}
      onClick={onClick}
      disabled={!clickable}
    >
      <img
        src="/stagio-logo.png"
        alt="Stag.io logo"
        className="stagio-logo-img"
      />

      <div className="stagio-logo-text">
        <h2>
          Stag<span>.io</span>
        </h2>

        {subtitle ? <p>{subtitle}</p> : null}
      </div>
    </button>
  );
}