import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import "../style/RegistrationPage.css";

export default function RegistrationPage() {
  const [role, setRole] = useState("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const navigate = useNavigate();

  const getPasswordStrength = (pass) => {
    if (pass.length === 0) return null;
    if (pass.length < 6) return 'weak';
    if (pass.length < 10) return 'medium';
    return 'strong';
  };

  const handleContinue = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setMessageType("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match!");
      setMessageType("error");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters long!");
      setMessageType("error");
      setLoading(false);
      return;
    }

    await supabase.auth.signOut();

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: "http://localhost:3000/VerifyPage",
      },
    });

    if (error) {
      setMessage(error.message);
      setMessageType("error");
      setLoading(false);
      return;
    }

    sessionStorage.setItem("pendingEmail", email);
    sessionStorage.setItem("pendingPassword", password);
    sessionStorage.setItem("pendingRole", role);
    sessionStorage.setItem("linkSentTime", Date.now());

    setMessage("Check your email for the verification link!");
    setMessageType("success");
    
    setTimeout(() => {
      navigate("/VerifyPage");
    }, 2000);

    setLoading(false);
  };

  const passwordStrength = getPasswordStrength(password);

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-header">
          <div className="register-logo">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
            </svg>
          </div>
          <h1 className="register-title">Create Account</h1>
          <p className="register-subtitle">Join us for an elegant experience</p>
        </div>

        <form onSubmit={handleContinue}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-wrapper">
              <span className="input-icon">✉</span>
              <input
                type="email"
                className="form-input"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-wrapper">
              <span className="input-icon">🔒</span>
              <input
                type={showPassword ? "text" : "password"}
                className="form-input"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
            {password && (
              <div className="password-strength">
                <div className={`password-strength-bar strength-${passwordStrength}`}></div>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <div className="input-wrapper">
              <span className="input-icon">🔐</span>
              <input
                type={showConfirmPassword ? "text" : "password"}
                className="form-input"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label="Toggle confirm password visibility"
              >
                {showConfirmPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
          </div>

          <div className="role-selection">
            <div className="role-option">
              <input
                type="radio"
                id="user"
                name="role"
                value="user"
                checked={role === "user"}
                onChange={(e) => setRole(e.target.value)}
              />
              <label htmlFor="user" className="role-label">
                <span className="role-icon">👤</span>
                <span className="role-name">User</span>
                <span className="role-desc">Browse & Book</span>
              </label>
            </div>

            <div className="role-option">
              <input
                type="radio"
                id="owner"
                name="role"
                value="owner"
                checked={role === "owner"}
                onChange={(e) => setRole(e.target.value)}
              />
              <label htmlFor="owner" className="role-label">
                <span className="role-icon">💼</span>
                <span className="role-name">Business Owner</span>
                <span className="role-desc">List Services</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="btn-register"
            disabled={loading}
          >
            {loading && <span className="loading-spinner"></span>}
            {loading ? "Creating Account..." : "Create Account"}
          </button>

          {message && (
            <div className={`message-box message-${messageType}`}>
              {message}
            </div>
          )}

          <div className="divider">
            <span>OR</span>
          </div>

          <div className="login-link">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => navigate("/LoginPage")}
            >
              Log In
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}