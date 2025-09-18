import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./components/LandingPage.jsx";
import Login from "./components/Login.jsx";
import Register from "./components/Register.jsx";
import ChatDashboard from "./components/ChatDashboard.jsx";

export default function App() {
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [user, setUser] = useState(null); // logged-in user

  // Called after successful login
  const handleLoginSuccess = (userData) => {
    setUser(userData);
    setShowLogin(false);
  };

  // Called after successful registration
  const handleRegisterSuccess = (userData) => {
    setUser(userData);
    setShowRegister(false);
  };

  // Logout
  const handleLogout = () => {
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Show dashboard if logged in */}
        <Route
          path="/*"
          element={
            user ? <ChatDashboard user={user} /> : <LandingPageWrapper />
          }
        />
      </Routes>
    </BrowserRouter>
  );

  function LandingPageWrapper() {
    return (
      <div>
        <LandingPage
          onLoginClick={() => setShowLogin(true)}
          onRegisterClick={() => setShowRegister(true)}
        />

        {showLogin && (
          <Login
            onLoginSuccess={handleLoginSuccess}
            onClose={() => setShowLogin(false)}
          />
        )}

        {showRegister && (
          <Register
            onRegisterSuccess={handleRegisterSuccess}
            onClose={() => setShowRegister(false)}
          />
        )}
      </div>
    );
  }
}
