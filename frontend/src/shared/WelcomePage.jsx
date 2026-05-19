import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Building2,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";
import StagioLogo from "./StagioLogo";
import { login } from "../api/auth";
import "./stagioLogo.css";
import "./welcome.css";

const steps = [
  { id: "landing" },
  {
    id: "about",
    title: "Welcome to Stag.io",
    description:
      "A comprehensive platform that bridges the gap between universities and companies, providing students with meaningful internship opportunities while streamlining the recruitment process for organizations.",
    features: [
      "Smart matching between students and companies",
      "Real-time application tracking",
      "Document management & validation",
      "Analytics & performance insights",
    ],
    images: [
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&h=360&fit=crop",
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&h=360&fit=crop",
      "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=600&h=360&fit=crop",
    ],
  },
  {
    id: "student",
    icon: GraduationCap,
    title: "For Students",
    description:
      "Discover internship opportunities across all fields. Apply with one click, track your applications in real-time, and communicate directly with companies.",
    highlights: [
      { icon: BookOpen, text: "Browse offers from all sectors" },
      { icon: Briefcase, text: "One-click applications" },
      { icon: ClipboardCheck, text: "Track application status" },
      { icon: Mail, text: "Direct messaging with companies" },
    ],
    color: "student",
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=900&h=600&fit=crop",
  },
  {
    id: "company",
    icon: Building2,
    title: "For Companies",
    description:
      "Post internship offers, review qualified candidates, and manage your recruitment pipeline efficiently.",
    highlights: [
      { icon: Briefcase, text: "Post & manage offers" },
      { icon: GraduationCap, text: "Access diverse talent pool" },
      { icon: ClipboardCheck, text: "Review & filter candidates" },
      { icon: Mail, text: "Built-in notifications" },
    ],
    color: "company",
    image:
      "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=900&h=600&fit=crop",
  },
  {
    id: "admin",
    icon: ShieldCheck,
    title: "For University Administration",
    description:
      "Oversee the internship ecosystem. Validate placements, generate official documents, monitor statistics, and ensure smooth operations.",
    highlights: [
      { icon: ClipboardCheck, text: "Validate internships" },
      { icon: BookOpen, text: "Generate documents" },
      { icon: Briefcase, text: "Monitor companies" },
      { icon: GraduationCap, text: "Track students" },
    ],
    color: "admin",
    image:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=900&h=600&fit=crop",
  },
  { id: "role-select" },
  { id: "login" },
];

const roles = [
  {
    id: "student",
    label: "Student",
    registerLabel: "Student",
    icon: GraduationCap,
    path: "/student",
    color: "student",
  },
  {
    id: "company",
    label: "Company",
    registerLabel: "Company",
    icon: Building2,
    path: "/company",
    color: "company",
  },
  {
    id: "admin",
    label: "University Administration",
    registerLabel: "Administration",
    icon: ShieldCheck,
    path: "/admin",
    color: "admin",
  },
];

const loginStepIndex = steps.findIndex((item) => item.id === "login");
const roleSelectStepIndex = steps.findIndex((item) => item.id === "role-select");

function getRoleFromSearch(search) {
  const queryRole = new URLSearchParams(search).get("role");
  return roles.find((role) => role.id === queryRole)?.id || null;
}

function isValidEmail(email) {
  return /\S+@\S+\.\S+/.test(email);
}

export default function WelcomePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialRole = getRoleFromSearch(location.search);

  const [step, setStep] = useState(initialRole ? loginStepIndex : 0);
  const [logoClicked, setLogoClicked] = useState(false);
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [transitioning, setTransitioning] = useState(false);

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [loginErrors, setLoginErrors] = useState({});

  const currentStep = steps[step];

  const selectedRoleObject = useMemo(() => {
    return roles.find((role) => role.id === selectedRole) || null;
  }, [selectedRole]);

  // NOTE: keep localStorage usage minimal (token/role/theme only).

  useEffect(() => {
    const roleFromQuery = getRoleFromSearch(location.search);

    if (roleFromQuery) {
      setSelectedRole(roleFromQuery);
      setStep(loginStepIndex);
      setLogoClicked(false);
      return;
    }

    if (location.search === "" && step === loginStepIndex && !selectedRole) {
      setStep(0);
    }
  }, [location.search, selectedRole, step]);

  const animateTo = (nextStep) => {
    setTransitioning(true);

    setTimeout(() => {
      setStep(nextStep);
      setTransitioning(false);
    }, 280);
  };

  const goNext = () => {
    if (step < steps.length - 1) {
      animateTo(step + 1);
    }
  };

  const goBack = () => {
    if (step > 0) {
      animateTo(step - 1);
    }
  };

  const handleChooseAnotherRole = () => {
    setSelectedRole(null);
    setShowPassword(false);
    setRememberMe(false);
    setLoginForm({ email: "", password: "" });
    setLoginErrors({});

    if (location.search) {
      navigate("/", { replace: true });
    }

    animateTo(roleSelectStepIndex);
  };

  const handleLogoClick = () => {
    setLogoClicked(true);

    setTimeout(() => {
      animateTo(1);
    }, 750);
  };

  const handleRoleSelect = (roleId) => {
    setSelectedRole(roleId);
    setLoginForm({ email: "", password: "" });
    setLoginErrors({});
    animateTo(loginStepIndex);
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;

    setLoginForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setLoginErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateLogin = () => {
    const nextErrors = {};

    if (!loginForm.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!isValidEmail(loginForm.email)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!loginForm.password.trim()) {
      nextErrors.password = "Password is required.";
    }

    setLoginErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!selectedRoleObject) return;

    if (!validateLogin()) return;

    try {
      const data = await login(loginForm);
      localStorage.setItem("stagio_token", data.access_token);
      localStorage.setItem("stagio_role", data.role);

      // data.role should match selectedRoleObject.id
      if (data.role !== selectedRoleObject.id) {
        setLoginErrors({ email: `You are logged in as ${data.role}, not ${selectedRoleObject.id}.` });
        return;
      }

      navigate(selectedRoleObject.path);
    } catch (error) {
      setLoginErrors({ 
        email: error.response?.data?.error || "Invalid credentials or server error." 
      });
    }
  };

  const handleRegister = () => {
    if (selectedRole === "admin") return;

    const fallbackRole = selectedRole || "student";
    navigate(`/register?role=${fallbackRole}`);
  };

  const skipToRoleSelect = () => {
    setLogoClicked(false);
    setSelectedRole(null);
    animateTo(roleSelectStepIndex);
  };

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

      {currentStep.id !== "role-select" && currentStep.id !== "login" && (
        <button
          type="button"
          className="welcome-skip-btn"
          onClick={skipToRoleSelect}
        >
          Skip
          <ArrowRight size={16} />
        </button>
      )}

      <div
        className={`welcome-content ${transitioning ? "is-transitioning" : ""}`}
      >
        {currentStep.id === "landing" && (
          <section className="welcome-landing">
            <div
              className={`welcome-logo-button ${
                logoClicked ? "is-clicked" : ""
              }`}
            >
              <StagioLogo
                variant="welcome"
                subtitle="Click to begin"
                clickable
                onClick={handleLogoClick}
              />
            </div>

            <div className="welcome-arrow">
              <ChevronDown size={28} />
            </div>
          </section>
        )}

        {currentStep.id === "about" && (
          <section className="welcome-card welcome-about">
            <div className="welcome-card-header center">
              <div className="welcome-about-logo">
                <StagioLogo
                  variant="sidebar"
                  subtitle="Internship management platform"
                />
              </div>

              <h2 className="welcome-brand-title">
                Welcome to <span>Stag.io</span>
              </h2>

              <p className="welcome-muted">{currentStep.description}</p>
            </div>

            <div className="welcome-feature-pills">
              {currentStep.features.map((feature) => (
                <span key={feature} className="welcome-pill">
                  {feature}
                </span>
              ))}
            </div>

            <div className="welcome-about-images">
              {currentStep.images.map((image, index) => (
                <div className="welcome-about-image-card" key={index}>
                  <img src={image} alt="Platform preview" />
                </div>
              ))}
            </div>

            <div className="welcome-actions center">
              <NextButton onClick={goNext} />
            </div>
          </section>
        )}

        {(currentStep.id === "student" ||
          currentStep.id === "company" ||
          currentStep.id === "admin") && (
          <RoleDescription step={currentStep} onNext={goNext} onBack={goBack} />
        )}

        {currentStep.id === "role-select" && (
          <section className="welcome-card">
            <div className="welcome-card-header center">
              <div className="welcome-about-logo">
                <StagioLogo variant="sidebar" subtitle="Choose your workspace" />
              </div>

              <h2>Choose Your Role</h2>

              <p className="welcome-muted">
                Select how you&apos;d like to use the platform
              </p>
            </div>

            <div className="welcome-role-grid">
              {roles.map((role) => {
                const Icon = role.icon;

                return (
                  <button
                    key={role.id}
                    type="button"
                    className={`welcome-role-card ${role.color}`}
                    onClick={() => handleRoleSelect(role.id)}
                  >
                    <div className="welcome-role-card-glow" />

                    <div className={`welcome-role-icon ${role.color}`}>
                      <Icon size={30} />
                    </div>

                    <h3>{role.label}</h3>

                    <span className="welcome-role-arrow">
                      <ArrowRight size={16} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="welcome-actions center">
              <button
                type="button"
                className="welcome-btn ghost"
                onClick={goBack}
              >
                ← Back
              </button>
            </div>
          </section>
        )}

        {currentStep.id === "login" && selectedRoleObject && (
          <section
            className={`welcome-card welcome-login-card welcome-auth-card ${selectedRoleObject.color}`}
          >
            <div className="welcome-login-badge">
              <div
                className={`welcome-role-icon small ${selectedRoleObject.color}`}
              >
                {React.createElement(selectedRoleObject.icon, { size: 26 })}
              </div>
            </div>

            <div className="welcome-card-header center">
              <h2>Sign in as {selectedRoleObject.label}</h2>

              <p className="welcome-muted">
                Enter your credentials to continue
              </p>
            </div>

            <form className="welcome-form" onSubmit={handleLogin}>
              <label className="welcome-field-label">Email address</label>

              <div
                className={`welcome-input-wrap ${selectedRoleObject.color} ${
                  loginErrors.email ? "has-error" : ""
                }`}
              >
                <Mail size={16} className="welcome-input-icon" />

                <input
                  type="email"
                  name="email"
                  value={loginForm.email}
                  onChange={handleLoginChange}
                  placeholder="Email address"
                />
              </div>

              {loginErrors.email ? (
                <p className="welcome-field-error">{loginErrors.email}</p>
              ) : null}

              <label className="welcome-field-label">Password</label>

              <div
                className={`welcome-input-wrap password-wrap ${
                  selectedRoleObject.color
                } ${loginErrors.password ? "has-error" : ""}`}
              >
                <Lock size={16} className="welcome-input-icon" />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={loginForm.password}
                  onChange={handleLoginChange}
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

              {loginErrors.password ? (
                <p className="welcome-field-error">{loginErrors.password}</p>
              ) : null}

              <label
                className={`welcome-remember-row ${selectedRoleObject.color}`}
              >
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />

                <span className="welcome-checkmark" />
                <span>Remember me</span>
              </label>

              <button
                type="submit"
                className={`welcome-btn full ${selectedRoleObject.color}`}
              >
                Sign In
              </button>
            </form>

            {selectedRoleObject.id !== "admin" ? (
              <>
                <p className="welcome-signup-text">
                  Don&apos;t have a{" "}
                  {selectedRoleObject.registerLabel.toLowerCase()} account?
                </p>

                <button
                  type="button"
                  onClick={handleRegister}
                  className="welcome-register-role-link"
                >
                  Register as {selectedRoleObject.registerLabel}
                </button>
              </>
            ) : (
              <p className="welcome-signup-text">
                Administration accounts are created by the university.
              </p>
            )}

            <div className="welcome-actions center stack-on-mobile">
              <button
                type="button"
                className="welcome-btn ghost"
                onClick={handleChooseAnotherRole}
              >
                ← Choose another role
              </button>
            </div>
          </section>
        )}
      </div>

      {step > 0 && step < steps.length - 1 && (
        <div className="welcome-step-indicators">
          {steps.slice(1, -1).map((_, index) => {
            const active = index === step - 1;
            const passed = index < step - 1;

            return (
              <span
                key={index}
                className={`welcome-step-dot ${
                  active ? "active" : passed ? "passed" : ""
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function RoleDescription({ step, onNext, onBack }) {
  const Icon = step.icon;

  return (
    <section className="welcome-card">
      <div className="welcome-role-section">
        <div className="welcome-role-image-wrap">
          <img
            src={step.image}
            alt={step.title}
            className="welcome-role-image"
          />
        </div>

        <div className="welcome-role-content">
          <div className={`welcome-role-icon ${step.color}`}>
            <Icon size={30} />
          </div>

          <h2>{step.title}</h2>

          <p className="welcome-muted left">{step.description}</p>

          <div className="welcome-highlight-grid">
            {step.highlights.map((item) => {
              const HighlightIcon = item.icon;

              return (
                <div className="welcome-highlight-card" key={item.text}>
                  <HighlightIcon size={18} />
                  <span>{item.text}</span>
                </div>
              );
            })}
          </div>

          <div className="welcome-actions">
            <button type="button" className="welcome-btn ghost" onClick={onBack}>
              ← Back
            </button>

            <NextButton onClick={onNext} />
          </div>
        </div>
      </div>
    </section>
  );
}

function NextButton({ onClick }) {
  return (
    <button type="button" className="welcome-btn primary" onClick={onClick}>
      Next
      <ArrowRight size={16} />
    </button>
  );
}