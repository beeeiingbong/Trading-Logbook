import React, { useState, useEffect } from "react";
import Dashboard from "./Components/DashBoard";

export default function App() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  // FIX: was `useState(false)`, so a refresh always dropped you back to
  // the PIN screen regardless of having already signed in. Read the
  // saved session on load, same pattern as `theme` below.
  const [authenticated, setAuthenticated] = useState(
    () => localStorage.getItem("authenticated") === "true",
  );

  // FIX: theme now lives here, once, as the single source of truth.
  // Both the sign-in page and the Dashboard (and anything the Dashboard
  // renders) read/drive it through props instead of each keeping their
  // own copy — that's what let the two get out of sync before.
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

  function submitPin(e) {
    e && e.preventDefault();
    if (pin.trim() === "9090") {
      setAuthenticated(true);
      localStorage.setItem("authenticated", "true"); // FIX: persist the session
      setError("");
    } else {
      setError("Incorrect PIN");
    }
  }

  function logout() {
    setAuthenticated(false);
    localStorage.removeItem("authenticated"); // FIX: clear the session on logout
    setPin("");
  }

  if (authenticated) {
    return (
      <Dashboard theme={theme} toggleTheme={toggleTheme} onLogout={logout} />
    );
  }

  return (
    <div className="tl-root" role="main" aria-label="TradeLog sign-in page">
      <h2 className="sr-only">TradeLog — Trading Logbook sign-in page</h2>

      <button className="theme-toggle" aria-label="Toggle theme">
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
            <span className="sym">AAPL</span> &nbsp;
            <span className="up">↑ 189.42</span> &nbsp;+1.2%
          </span>
          <span className="ticker-item">
            <span className="sym">BTC/USD</span> &nbsp;
            <span className="up">↑ 68,420</span> &nbsp;+2.4%
          </span>
          <span className="ticker-item">
            <span className="sym">ETH/USD</span> &nbsp;
            <span className="dn">↓ 3,812</span> &nbsp;-0.8%
          </span>
          <span className="ticker-item">
            <span className="sym">TSLA</span> &nbsp;
            <span className="up">↑ 245.11</span> &nbsp;+3.1%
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
          Your personal trading journal — log entries, review performance, and
          sharpen your strategy.
        </div>

        <div className="divider">
          <hr />
          <span>Enter 4‑digit PIN</span>
          <hr />
        </div>

        <form className="pin-form" onSubmit={submitPin}>
          <input
            type="password"
            className="pin-input"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ""))}
            placeholder="----"
            aria-label="4 digit PIN (input masked)"
            autoComplete="one-time-code"
          />
          <button type="submit" className="pin-btn">
            Enter
          </button>
        </form>
        {error && <div style={{ color: "#f87171", marginTop: 8 }}>{error}</div>}
      </div>
    </div>
  );
}
