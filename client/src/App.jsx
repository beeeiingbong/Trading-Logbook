import React, { useState, useEffect } from "react";
import Dashboard from "./Components/DashBoard";

export default function App() {
  const [pin, setPin] = useState(["", "", "", ""]);
  const [error, setError] = useState("");
  const [authenticated, setAuthenticated] = useState(() => {
    return localStorage.getItem("authenticated") === "true";
  });

  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "dark",
  );

  useEffect(() => {
    if (theme === "light") {
      document.documentElement.classList.add("light-theme");
      document.documentElement.classList.remove("dark-theme");
    } else {
      document.documentElement.classList.remove("light-theme");
      document.documentElement.classList.add("dark-theme");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }

  const storedPin = localStorage.getItem("userPin") || "1234";

  const handlePinChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const newPin = [...pin];
    newPin[index] = value.slice(-1);
    setPin(newPin);
    setError("");

    // Auto focus next input
    if (value && index < 3) {
      const nextInput = document.getElementById(`pin-digit-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !pin[index] && index > 0) {
      const prevInput = document.getElementById(`pin-digit-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleLogin = (e) => {
    if (e) e.preventDefault();
    const enteredPin = pin.join("");
    if (enteredPin === storedPin) {
      localStorage.setItem("authenticated", "true");
      setAuthenticated(true);
      setError("");
    } else {
      setError("Incorrect PIN. Default PIN is 1234.");
    }
  };

  const handleQuickDemoAccess = () => {
    setPin(["1", "2", "3", "4"]);
    localStorage.setItem("authenticated", "true");
    setAuthenticated(true);
    setError("");
  };

  function logout() {
    setAuthenticated(false);
    localStorage.removeItem("authenticated");
    setPin(["", "", "", ""]);
  }

  if (authenticated) {
    return (
      <Dashboard theme={theme} toggleTheme={toggleTheme} onLogout={logout} />
    );
  }

  return (
    <div className="tl-root" role="main" aria-label="TradeLog sign-in page">
      <h2 className="sr-only">TradeLog — Trading Logbook sign-in page</h2>

      <button
        className="theme-toggle"
        onClick={toggleTheme}
        aria-label="Toggle theme"
      >
        <label className="switch">
          <input
            type="checkbox"
            checked={theme === "dark"}
            onChange={toggleTheme}
          />
          <span className="slider round"></span>
        </label>
      </button>

      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />
      <div className="grid-overlay" />

      <svg
        className="bg-chart"
        viewBox="0 0 680 120"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <polyline
          points="0,90 40,75 80,82 120,60 160,65 200,45 240,55 280,38 320,42 360,28 400,35 440,20 480,30 520,18 560,25 600,12 640,20 680,8"
          fill="none"
          stroke="#00c8ff"
          strokeWidth="1.5"
        />
        <polyline
          points="0,90 40,75 80,82 120,60 160,65 200,45 240,55 280,38 320,42 360,28 400,35 440,20 480,30 520,18 560,25 600,12 640,20 680,8 680,120 0,120"
          fill="url(#chartGrad)"
          opacity="0.4"
        />
        <defs>
          <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00c8ff" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#00c8ff" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <div className="ticker-bar" aria-hidden="true">
        <div className="ticker-inner">
          <span className="ticker-item">
            <span className="sym">NIFTY 50</span> &nbsp;
            <span className="up">↑ 24,530</span> &nbsp;+0.8%
          </span>
          <span className="ticker-item">
            <span className="sym">BTC/USD</span> &nbsp;
            <span className="up">↑ 68,420</span> &nbsp;+2.4%
          </span>
          <span className="ticker-item">
            <span className="sym">EUR/USD</span> &nbsp;
            <span className="dn">↓ 1.0880</span> &nbsp;-0.2%
          </span>
          <span className="ticker-item">
            <span className="sym">RELIANCE</span> &nbsp;
            <span className="up">↑ 3,120</span> &nbsp;+1.5%
          </span>
        </div>
      </div>

      <div className="glass-card">
        <div className="card-glow" />
        <div className="card-accent" />

        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <polyline
                points="2,18 8,10 13,14 22,4"
                stroke="white"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="16,4 22,4 22,10"
                stroke="white"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <line
                x1="2"
                y1="22"
                x2="22"
                y2="22"
                stroke="white"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.5"
              />
            </svg>
          </div>
          <div>
            <div className="brand-name">TradeLog</div>
            <div className="brand-sub">Trading Logbook</div>
          </div>
        </div>

        <div className="headline">
          Track Every Trade.
          <br />
          Master Your Edge.
        </div>
        <div className="subline">
          Enter your 4-digit PIN to access your personal trading journal.
        </div>

        <div className="divider">
          <hr />
          <span>Security PIN Code</span>
          <hr />
        </div>

        <form onSubmit={handleLogin} className="pin-form">
          <div className="pin-input-group">
            {pin.map((digit, idx) => (
              <input
                key={idx}
                id={`pin-digit-${idx}`}
                type="password"
                maxLength="1"
                value={digit}
                onChange={(e) => handlePinChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="pin-digit-box"
                autoFocus={idx === 0}
              />
            ))}
          </div>

          <button type="submit" className="pin-submit-btn">
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Unlock Journal
          </button>
        </form>

        <button
          type="button"
          onClick={handleQuickDemoAccess}
          className="demo-link-btn"
        >
          Default PIN is 1234 (Click to Auto-fill)
        </button>

        {error && <div className="auth-error-msg">{error}</div>}
      </div>
    </div>
  );
}
