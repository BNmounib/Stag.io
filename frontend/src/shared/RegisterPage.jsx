import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Building2,
  ShieldCheck,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react";
import { register } from "../api/auth";
import "./welcome.css";

const roles = [
  {
    id: "student",
    label: "Student",
    registerLabel: "Student",
    icon: GraduationCap,
    loginPath: "/?role=student",
    color: "student",
  },
  {
    id: "company",
    label: "Company",
    registerLabel: "Company",
    icon: Building2,
    loginPath: "/?role=company",
    color: "company",
  },
  {
    id: "admin",
    label: "University Administration",
    registerLabel: "Administration",
    icon: ShieldCheck,
    loginPath: "/?role=admin",
    color: "admin",
  },
];

function getRoleFromSearch(search) {
  const queryRole = new URLSearchParams(search).get("role");
  return roles.find((role) => role.id === queryRole)?.id || "student";
}

function isValidEmail(email) {
  return /\S+@\S+\.\S+/.test(email);
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const selectedRole = getRoleFromSearch(location.search);

  const roleObject = useMemo(() => {
    return roles.find((role) => role.id === selectedRole) || roles[0];
  }, [selectedRole]);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});

  const Icon = roleObject.icon;
  const isAdmin = roleObject.id === "admin";

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateRegister = () => {
    const nextErrors = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName =
        roleObject.id === "student"
          ? "Full name is required."
          : "Company name is required.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!isValidEmail(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!form.password.trim()) {
      nextErrors.password = "Password is required.";
    } else if (form.password.length < 6) {
      nextErrors.password = "Password must contain at least 6 characters.";
    }

    if (!form.confirmPassword.trim()) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (isAdmin) {
      navigate("/?role=admin");
      return;
    }

    if (!validateRegister()) return;

    try {
      const data = await register({
        name: form.fullName,
        email: form.email,
        password: form.password,
        role: roleObject.id,
      });

      const token = data?.access_token || data?.token;
      const role = data?.role || data?.user?.role || roleObject.id;

      if (token) {
        localStorage.setItem("stagio_token", token);
      }
      localStorage.setItem("stagio_role", role);
      alert(`${roleObject.registerLabel} account created successfully.`);
      navigate(roleObject.id === "student" ? "/student" : "/company");
    } catch (error) {
      setErrors({ email: error.response?.data?.email?.[0] || "Registration failed." });
    }
  };

  const goToSignIn = () => {
    navigate(roleObject.loginPath);
  };

  if (isAdmin) {
    return (
      <div className="welcome-page">
        <div className="welcome-video-wrap">
          <video autoPlay loop muted playsInline className="welcome-video">
            <source
              src="https://videos.pexels.com/video-files/3129671/3129671-uhd_2560_1440_30fps.mp4"
              type="video/mp4"
            />
          </video>

          <div className="welcome-overlay" />
          <div className="welcome-grid" />
          <div className="welcome-blob welcome-blob-one" />
          <div className="welcome-blob welcome-blob-two" />
        </div>

        <div className="welcome-content">
          <section
            className={`welcome-card welcome-login-card welcome-register-card welcome-auth-card ${roleObject.color}`}
          >
            <div className="welcome-login-badge">
              <div className={`welcome-role-icon small ${roleObject.color}`}>
                <Icon size={26} />
              </div>
            </div>

            <div className="welcome-card-header center">
              <h2>Administration Registration</h2>

              <p className="welcome-muted">
                Administration accounts are created by the university.
              </p>
            </div>

            <button
              type="button"
              className="welcome-btn full admin"
              onClick={goToSignIn}
            >
              Sign in as Administration
            </button>

            <button
              type="button"
              className="welcome-btn ghost register-back-btn"
              onClick={() => navigate("/")}
            >
              <ArrowLeft size={16} />
              Back to welcome
            </button>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="welcome-page">
      <div className="welcome-video-wrap">
        <video autoPlay loop muted playsInline className="welcome-video">
          <source
            src="https://videos.pexels.com/video-files/3129671/3129671-uhd_2560_1440_30fps.mp4"
            type="video/mp4"
          />
        </video>

        <div className="welcome-overlay" />
        <div className="welcome-grid" />
        <div className="welcome-blob welcome-blob-one" />
        <div className="welcome-blob welcome-blob-two" />
      </div>

      <div className="welcome-content">
        <section
          className={`welcome-card welcome-login-card welcome-register-card welcome-auth-card ${roleObject.color}`}
        >
          <div className="welcome-login-badge">
            <div className={`welcome-role-icon small ${roleObject.color}`}>
              <Icon size={26} />
            </div>
          </div>

          <div className="welcome-card-header center">
            <h2>Register as {roleObject.registerLabel}</h2>

            <p className="welcome-muted">
              {roleObject.id === "student"
                ? "Create your student account to access the platform"
                : "Register your company account and wait for university validation"}
            </p>
          </div>

          <form className="welcome-form" onSubmit={handleRegister}>
            <label className="welcome-field-label">
              {roleObject.id === "student" ? "Full name" : "Company name"}
            </label>

            <div
              className={`welcome-input-wrap ${roleObject.color} ${
                errors.fullName ? "has-error" : ""
              }`}
            >
              <User size={16} className="welcome-input-icon" />

              <input
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                placeholder={
                  roleObject.id === "student"
                    ? "Student full name"
                    : "Company name"
                }
              />
            </div>

            {errors.fullName ? (
              <p className="welcome-field-error">{errors.fullName}</p>
            ) : null}

            <label className="welcome-field-label">Email address</label>

            <div
              className={`welcome-input-wrap ${roleObject.color} ${
                errors.email ? "has-error" : ""
              }`}
            >
              <Mail size={16} className="welcome-input-icon" />

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder={
                  roleObject.id === "student"
                    ? "Enter student email"
                    : "Enter company email"
                }
              />
            </div>

            {errors.email ? (
              <p className="welcome-field-error">{errors.email}</p>
            ) : null}

            <label className="welcome-field-label">Password</label>

            <div
              className={`welcome-input-wrap password-wrap ${roleObject.color} ${
                errors.password ? "has-error" : ""
              }`}
            >
              <Lock size={16} className="welcome-input-icon" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Password"
              />

              <button
                type="button"
                className="welcome-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {errors.password ? (
              <p className="welcome-field-error">{errors.password}</p>
            ) : null}

            <label className="welcome-field-label">Confirm password</label>

            <div
              className={`welcome-input-wrap password-wrap ${roleObject.color} ${
                errors.confirmPassword ? "has-error" : ""
              }`}
            >
              <Lock size={16} className="welcome-input-icon" />

              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm password"
              />

              <button
                type="button"
                className="welcome-password-toggle"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
              >
                {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {errors.confirmPassword ? (
              <p className="welcome-field-error">{errors.confirmPassword}</p>
            ) : null}

            <button
              type="submit"
              className={`welcome-btn full ${roleObject.color}`}
            >
              Register as {roleObject.registerLabel}
            </button>
          </form>

          <p className="welcome-signup-text">
            Already have a {roleObject.registerLabel.toLowerCase()} account?
          </p>

          <button
            type="button"
            onClick={goToSignIn}
            className="welcome-register-role-link"
          >
            Sign in as {roleObject.registerLabel}
          </button>
        </section>
      </div>
    </div>
  );
}