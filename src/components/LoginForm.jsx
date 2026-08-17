import { useState } from "react";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../api/client.js";

const LOGIN_API = `${API_BASE_URL}/auth/login.php`;

export default function LoginForm({ onLogin }) {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (event) => {
  event.preventDefault();

  const cleanUsername = username.trim();

  if (!cleanUsername || !password) {
    setMessage(
      "Please enter your username/email and password."
    );
    return;
  }

  setMessage("");
  setIsLoading(true);

  try {
    const formData = new URLSearchParams();

    formData.append("username", cleanUsername);
    formData.append("password", password);

    const response = await fetch(LOGIN_API, {
      method: "POST",

      headers: {
        "Content-Type":
          "application/x-www-form-urlencoded",
      },

      body: formData.toString(),

      // Important if PHP uses $_SESSION
      credentials: "include",
    });

    const responseText = await response.text();

    console.log("HTTP status:", response.status);
    console.log("Backend response:", responseText);

    if (!responseText.trim()) {
      throw new Error(
        `Backend returned an empty response. HTTP status: ${response.status}`
      );
    }

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(
        `Backend returned invalid JSON: ${responseText}`
      );
    }

    // Backend rejected login
    if (!response.ok || !data.success) {
      throw new Error(
        data.message ||
          "Invalid username/email or password."
      );
    }

    // Backend accepted login
    if (data.user) {
    // User is doing a real login now
    localStorage.removeItem("projectSphereGuest");

    localStorage.setItem(
      "projectSphereUser",
      JSON.stringify(data.user)
    );
  }

    const successMessage =
      data.message || "Login successful.";

    setMessage(successMessage);

    onLogin?.(successMessage, data.user);

    // Redirect after successful backend authentication
    navigate("/dashboard", {
      replace: true,
    });
  } catch (error) {
    console.error("Login error:", error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : "Unable to connect to the login server.";

    setMessage(errorMessage);
  } finally {
    setIsLoading(false);
  }
};

  const handleGuestLogin = () => {
  const guestMessage = "You are browsing as a guest.";

  // Remove previous logged-in user's frontend data
  localStorage.removeItem("projectSphereUser");

  // Explicitly mark this dashboard session as guest
  localStorage.setItem("projectSphereGuest", "true");

  onLogin?.(guestMessage, {
    username: "Guest",
    name: "Guest User",
    role: "guest",
  });

  navigate("/dashboard", {
    replace: true,
  });
};

  return (
    <section className="login-panel">
      <div
        className="orb orb-top"
        aria-hidden="true"
      />

      <div
        className="orb orb-bottom"
        aria-hidden="true"
      />

      <div className="login-form-wrap">
        <Link
          className="back-link"
          to="/"
        >
          ← Back to home
        </Link>

        <h2>
          Welcome Back{" "}
          <span aria-hidden="true">👋</span>
        </h2>

        <p className="login-subtitle">
          Log in to your account
        </p>

        <form onSubmit={handleLogin}>
          <label htmlFor="username">
            Username
          </label>

          <div className="login-input">
            <UserRound
              size={25}
              strokeWidth={1.5}
            />

            <input
              id="username"
              name="username"
              type="text"
              value={username}
              placeholder="Username or email"
              autoComplete="username"
              onChange={(event) => setUsername(event.target.value)}
              disabled={isLoading}
              required
            />
          </div>

          <label htmlFor="password">
            Password
          </label>

          <div className="login-input">
            <LockKeyhole
              size={25}
              strokeWidth={1.5}
            />

            <input
              id="password"
              name="password"
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              value={password}
              placeholder="Enter your password"
              autoComplete="current-password"
              onChange={(event) =>
                setPassword(event.target.value)
              }
              disabled={isLoading}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowPassword(
                  (currentValue) =>
                    !currentValue
                )
              }
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
              disabled={isLoading}
            >
              {showPassword ? (
                <EyeOff size={22} />
              ) : (
                <Eye size={22} />
              )}
            </button>
          </div>

          {message && (
            <p
              className="login-message"
              role="alert"
            >
              {message}
            </p>
          )}

          <button
            className="login-submit"
            type="submit"
            disabled={isLoading}
          >
            {isLoading
              ? "Logging in..."
              : "Log In"}
          </button>

          <button
            className="guest-login"
            type="button"
            onClick={handleGuestLogin}
            disabled={isLoading}
          >
            Login as a guest!
          </button>
        </form>
      </div>
    </section>
  );
}


