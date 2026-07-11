import React from "react";
import { Activity, Target, DollarSign, TrendingUp } from "lucide-react";

export default function StatsGrid({ trades }) {
  const totalTrades = trades.length;

  const wins = trades.filter((t) => t.outcome === "Win").length;
  const losses = trades.filter((t) => t.outcome === "Loss").length;
  const breakEvens = trades.filter((t) => t.outcome === "Break-even").length;

  const winRate = totalTrades > 0 ? Math.round((wins / totalTrades) * 100) : 0;

  const totalProfit = trades.reduce((sum, t) => sum + Number(t.profit || 0), 0);

  const avgProfit = totalTrades > 0 ? totalProfit / totalTrades : 0;

  const cardStyle = {
    position: "relative",
    overflow: "hidden",
    background: "var(--card-bg)",
    border: "1px solid var(--card-border)",
    backdropFilter: "blur(28px)",
    WebkitBackdropFilter: "blur(28px)",
    borderRadius: 24,
    padding: 24,
    color: "var(--text)",
    boxShadow: "0 12px 35px rgba(0,0,0,.12)",
    transition: ".3s ease",
  };

  const iconCircle = {
    width: 48,
    height: 48,
    borderRadius: 16,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background:
      "linear-gradient(135deg, rgba(0,200,255,.15), rgba(124,58,237,.15))",
    border: "1px solid var(--card-border)",
    marginBottom: 18,
  };

  const valueStyle = {
    fontSize: 34,
    fontWeight: 700,
    letterSpacing: "-1px",
    color: "var(--text)",
    marginTop: 10,
    marginBottom: 6,
  };

  return (
    <>
      <style>{`
      
      .stats-grid{
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(260px,1fr));
        gap:22px;
        margin-bottom:30px;
      }

      .glass-card:hover{
        transform:translateY(-6px);
        border-color:rgba(0,200,255,.3);
        box-shadow:
        0 18px 40px rgba(0,0,0,.12),
        0 0 25px rgba(0,200,255,.12);
      }

      .glass-card::before{
        content:"";
        position:absolute;
        top:0;
        left:20px;
        right:20px;
        height:3px;
        border-radius:10px;
        background:
        linear-gradient(
        90deg,
        #38bdf8,
        #8b5cf6,
        #38bdf8
        );
      }

      .label{
        color:var(--muted);
        text-transform:uppercase;
        letter-spacing:.18em;
        font-size:.72rem;
        font-weight:700;
      }

      .detail{
        color:var(--muted);
        opacity:.85;
        font-size:.82rem;
      }

      .positive{
        color:#22c55e;
      }

      .negative{
        color:#ef4444;
      }

      .warning{
        color:#f59e0b;
      }

      .progress{
        margin-top:18px;
        width:100%;
        height:8px;
        background:
        color-mix(in srgb, var(--text) 8%, transparent);
        border-radius:999px;
        overflow:hidden;
      }

      .progress-fill{
        height:100%;
        border-radius:999px;
        background:
        linear-gradient(
        90deg,
        #00c8ff,
        #7c3aed);
        box-shadow:
        0 0 18px rgba(0,200,255,.45);
      }

      .profitChange{
        display:flex;
        align-items:center;
        gap:8px;
        color:#22c55e;
        font-size:.82rem;
        margin-top:8px;
      }

      `}</style>

      <div className="stats-grid">
        {/* Activity */}

        <div className="glass-card" style={cardStyle}>
          <div style={iconCircle}>
            <Activity size={22} color="#00c8ff" />
          </div>

          <div className="label">Trading Activity</div>

          <div style={valueStyle}>{totalTrades}</div>

          <div className="detail">
            🟢 {wins} Wins &nbsp;&nbsp; 🔴 {losses} Losses &nbsp;&nbsp; 🔵{" "}
            {breakEvens} Break-even
          </div>
        </div>

        {/* Win Rate */}

        <div className="glass-card" style={cardStyle}>
          <div style={iconCircle}>
            <Target size={22} color="#7c3aed" />
          </div>

          <div className="label">Win Rate</div>

          <div
            style={valueStyle}
            className={winRate >= 50 ? "positive" : "warning"}
          >
            {winRate}%
          </div>

          <div className="detail">
            {wins} of {totalTrades} trades won
          </div>

          <div className="progress">
            <div
              className="progress-fill"
              style={{
                width: `${winRate}%`,
              }}
            />
          </div>
        </div>

        {/* Profit */}

        <div className="glass-card" style={cardStyle}>
          <div style={iconCircle}>
            <DollarSign size={22} color="#22c55e" />
          </div>

          <div className="label">Net Profit / Loss</div>

          <div
            style={valueStyle}
            className={totalProfit >= 0 ? "positive" : "negative"}
          >
            {totalProfit >= 0 ? "+" : ""}$
            {totalProfit.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </div>

          <div className="detail">
            Avg $
            {avgProfit.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{" "}
            / Trade
          </div>

          <div className="profitChange">
            <TrendingUp size={16} />
            Overall Performance
          </div>
        </div>
      </div>
    </>
  );
}
