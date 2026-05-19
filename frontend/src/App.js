import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { CompanyProvider } from "./context/CompanyContext";
import { AdminProvider } from "./context/AdminContext";

import WelcomePage from "./shared/WelcomePage";
import RegisterPage from "./shared/RegisterPage";

import StudentDashboard from "./Student/StudentDashboard";
import Offers from "./Student/Offers";
import Application from "./Student/Application";
import Notification from "./Student/Notification";
import Profile from "./Student/Profile";
import ProfilePreview from "./Student/ProfilePreview";

import CompanyDashboard from "./company/CompanyDashboard";
import CompanyOffers from "./company/CompanyOffers";
import CompanyCandidates from "./company/CompanyCandidates";
import CompanyNotifications from "./company/CompanyNotifications";
import CompanyProfile from "./company/CompanyProfile";

import AdminDashboard from "./admin/AdminDashboard";
import AdminStudents from "./admin/AdminStudents";
import AdminCompanies from "./admin/AdminCompanies";
import AdminValidations from "./admin/AdminValidations";
import AdminStatistics from "./admin/AdminStatistics";

import "./dark-mode-theme.css";

export default function App() {
  return (
    <CompanyProvider>
      <AdminProvider>
        <Router>
          <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route path="/student" element={<StudentDashboard />} />
            <Route path="/student/offers" element={<Offers />} />
            <Route path="/student/application" element={<Application />} />
            <Route path="/student/notification" element={<Notification />} />
            <Route path="/student/profile" element={<Profile />} />
            <Route path="/student/profile/edit" element={<Profile />} />
            <Route path="/student/profile-preview" element={<ProfilePreview />} />

            <Route path="/company" element={<CompanyDashboard />} />
            <Route path="/company/offers" element={<CompanyOffers />} />
            <Route path="/company/candidates" element={<CompanyCandidates />} />
            <Route path="/company/notifications" element={<CompanyNotifications />} />
            <Route path="/company/profile" element={<CompanyProfile />} />

            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/students" element={<AdminStudents />} />
            <Route path="/admin/companies" element={<AdminCompanies />} />
            <Route path="/admin/validations" element={<AdminValidations />} />
            <Route path="/admin/statistics" element={<AdminStatistics />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AdminProvider>
    </CompanyProvider>
  );
}