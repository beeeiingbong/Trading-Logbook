import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import { Brain, TrendingUp, ShieldCheck, Activity } from "lucide-react";
import StatsGrid from "./StatsGrid";
import { PRESET_MENTAL_STATES } from "../types";

const getPnlRaw = (trade) =>
  Number(
    trade.profit !== undefined
      ? trade.profit
      : trade.pnl !== undefined
        ? trade.pnl
        : 0,
  );

const getDateValue = (trade) => {
  const raw = trade.date || trade.tradeDate;
  const time = new Date(raw || 0).getTime();
  return Number.isNaN(time) ? 0 : time;
};

const getDateLabel = (trade) => {
  const raw = trade.date || trade.tradeDate;
  if (!raw) return "";
  if (typeof raw === "string") return raw.split("T")[0];
  return raw.$date ? raw.$date.split("T")[0] : "";
};

export default function AnalyticsView({ trades = [], theme }) {
  const [currencyMode, setCurrencyMode] = useState("convertToUSD");

  const USD_TO_INR =
    import.meta.env && import.meta.env.VITE_USD_INR
      ? Number(import.meta.env.VITE_USD_INR)
      : 82.5;

  const convert = (amount, fromCurrency, toCurrency) => {
    if (amount === undefined || amount === null) return 0;
    if (fromCurrency === toCurrency) return Number(amount) || 0;
    if (fromCurrency === "USD" && toCurrency === "INR")
      return Number(amount) * USD_TO_INR;
    if (fromCurrency === "INR" && toCurrency === "USD")
      return Number(amount) / USD_TO_INR;
    return Number(amount) || 0;
  };

  const detectCurrency = (t) =>
    t.currency || (t.market === "Indian Market" ? "INR" : "USD");

  const getPnl = (trade) => {
    const raw = getPnlRaw(trade);
    const curr = detectCurrency(trade) || "USD";
    if (currencyMode === "convertToUSD") return convert(raw, curr, "USD");
    if (currencyMode === "convertToINR") return convert(raw, curr, "INR");
    return raw;
  };

  const targetCurrencySymbol =
    currencyMode === "convertToINR"
      ? "₹"
      : currencyMode === "convertToUSD"
        ? "$"
        : "";

  const isLight = theme === "light";
  const gridStroke = isLight
    ? "rgba(2, 18, 36, 0.08)"
    : "rgba(255,255,255,0.08)";
  const tickStroke = isLight ? "rgba(2,18,36,0.5)" : "rgba(255,255,255,0.35)";

  // Equity data
  const equityData = (() => {
    if (!trades || trades.length === 0) return [];
    const sorted = [...trades].sort(
      (a, b) => getDateValue(a) - getDateValue(b),
    );
    let running = 0;
    return sorted.map((t, i) => {
      const p = getPnl(t);
      running += p;
      return {
        tradeIndex: i + 1,
        date: getDateLabel(t),
        profit: Number(p.toFixed(2)),
        balance: Number(running.toFixed(2)),
      };
    });
  })();

  const netBalance = equityData[equityData.length - 1]?.balance || 0;

  const outcomeData = (() => {
    const wins = trades.filter((t) => t.outcome === "Win").length;
    const losses = trades.filter((t) => t.outcome === "Loss").length;
    const be = trades.filter((t) => t.outcome === "Break-even").length;
    return [
      { name: "Wins", value: wins, color: "#10b981" },
      { name: "Losses", value: losses, color: "#f43f5e" },
      { name: "Break-even", value: be, color: "#00c8ff" },
    ].filter((it) => it.value > 0);
  })();

  const mentalStateData = (() => {
    const map = {};
    PRESET_MENTAL_STATES.forEach(
      (s) => (map[s.label] = { totalPnl: 0, count: 0, wins: 0 }),
    );
    trades.forEach((t) => {
      const p = getPnl(t);
      (t.mentalStates || []).forEach((label) => {
        if (!map[label]) map[label] = { totalPnl: 0, count: 0, wins: 0 };
        map[label].count += 1;
        map[label].totalPnl += p;
        if (t.outcome === "Win") map[label].wins += 1;
      });
    });
    return Object.entries(map)
      .map(([state, s]) => ({
        state,
        totalPnl: Number(s.totalPnl.toFixed(2)),
        avgPnl: s.count ? Number((s.totalPnl / s.count).toFixed(2)) : 0,
        count: s.count,
        winRate: s.count ? Math.round((s.wins / s.count) * 100) : 0,
        emoji:
          PRESET_MENTAL_STATES.find((x) => x.label === state)?.emoji || "💭",
      }))
      .filter((x) => x.count > 0)
      .sort((a, b) => b.totalPnl - a.totalPnl);
  })();

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;
    const d = payload[0].payload;
    return (
      <div className="tooltip-card">
        <p className="tooltip-label">{d.date || "Trade " + d.tradeIndex}</p>
        <p>
          P&L:{" "}
          <span
            className={d.profit >= 0 ? "tooltip-positive" : "tooltip-negative"}
          >
            {d.profit >= 0 ? "+" : ""}
            {targetCurrencySymbol}
            {d.profit.toLocaleString()}
          </span>
        </p>
        <p className="tooltip-small">
          Running Equity:{" "}
          <strong>
            {targetCurrencySymbol}
            {d.balance.toLocaleString()}
          </strong>
        </p>
      </div>
    );
  };

  return (
    <div className="analytics-view">
      <div className="section-header">
        <div>
          <div className="section-tag">Dashboard Overview</div>
          <h2 className="section-title">Analytics Dashboard</h2>
          <p className="section-copy">
            Visual summaries of equity growth curves, win-to-loss distributions,
            and behavioral state performance patterns.
          </p>
        </div>
      </div>

      <StatsGrid trades={trades} />

      {!trades || trades.length === 0 ? (
        <div className="empty-panel">
          <Activity className="empty-icon" />
          <h3>No Analytics Data Available</h3>
          <p>
            Please log your first trade in the Log Entry page to start
            populating statistical and behavioral insights.
          </p>
        </div>
      ) : (
        <div className="analytics-grid">
          <div className="chart-card chart-large">
            <div className="chart-header">
              <div>
                <div className="chart-title">
                  <TrendingUp className="chart-icon" /> Cumulative Equity Curve
                </div>
                <div className="chart-subtitle">Chronological trade growth</div>
              </div>
              <div
                className={
                  netBalance >= 0
                    ? "chart-badge positive"
                    : "chart-badge negative"
                }
              >
                Net Balance: {netBalance >= 0 ? "+" : ""}
                {targetCurrencySymbol}
                {netBalance.toLocaleString()}
              </div>
            </div>

            <div className="chart-content">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart
                  data={equityData}
                  margin={{ top: 8, right: 16, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="balanceGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#8b5cf6"
                        stopOpacity={0.28}
                      />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                  <XAxis
                    dataKey="tradeIndex"
                    stroke={tickStroke}
                    tickLine={false}
                    tick={{ fill: tickStroke, fontSize: 11 }}
                  />
                  <YAxis
                    stroke={tickStroke}
                    tickLine={false}
                    tick={{ fill: tickStroke, fontSize: 11 }}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{
                      stroke: isLight
                        ? "rgba(2, 18, 36, 0.15)"
                        : "rgba(255,255,255,0.15)",
                      strokeWidth: 1,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="balance"
                    stroke="#a78bfa"
                    strokeWidth={2}
                    fill="url(#balanceGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-card chart-small">
            <div className="chart-header">
              <div>
                <div className="chart-title">
                  <ShieldCheck className="chart-icon" /> Win Ratio Distribution
                </div>
                <div className="chart-subtitle">Overall outcome breakdown</div>
              </div>
            </div>

            <div className="chart-content chart-pie">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={outcomeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {outcomeData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [String(value) + " trades", "Count"]}
                    contentStyle={{
                      backgroundColor: isLight ? "#ffffff" : "#090d16",
                      border: isLight
                        ? "1px solid rgba(2,18,36,0.12)"
                        : "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                      color: isLight ? "#021124" : "#fff",
                    }}
                    itemStyle={{ color: isLight ? "#021124" : "#fff" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="pie-legend">
              {outcomeData.map((item) => {
                const total = trades.length;
                const percentage =
                  total > 0 ? Math.round((item.value / total) * 100) : 0;
                return (
                  <div className="pie-legend-item" key={item.name}>
                    <span
                      className="legend-dot"
                      style={{ backgroundColor: item.color }}
                    />
                    <div>
                      <div className="legend-name">{item.name}</div>
                      <div className="legend-detail">
                        {item.value} trades · {percentage}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="chart-card mental-state-card">
            <div className="chart-header">
              <div>
                <div className="chart-title">
                  <Brain className="chart-icon" /> Psychological Impact Index
                </div>
                <div className="chart-subtitle">
                  Profit / loss broken down by mindset.
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <small style={{ color: "var(--muted)" }}>Currency:</small>
                <button
                  onClick={() => setCurrencyMode("convertToUSD")}
                  className={currencyMode === "convertToUSD" ? "active" : ""}
                >
                  USD
                </button>
                <button
                  onClick={() => setCurrencyMode("convertToINR")}
                  className={currencyMode === "convertToINR" ? "active" : ""}
                >
                  INR
                </button>
                <button
                  onClick={() => setCurrencyMode("asRecorded")}
                  className={currencyMode === "asRecorded" ? "active" : ""}
                >
                  As Recorded
                </button>
              </div>
            </div>

            {mentalStateData.length === 0 ? (
              <p className="chart-subtitle-alt" style={{ padding: "8px 0" }}>
                Log a mental state on a trade to see its impact here.
              </p>
            ) : (
              <div className="mental-state-layout">
                <div className="mental-state-list">
                  {mentalStateData.map((item) => {
                    const positive = item.totalPnl >= 0;
                    return (
                      <div
                        key={item.state}
                        className={
                          positive
                            ? "mental-state-item positive"
                            : "mental-state-item negative"
                        }
                      >
                        <div className="mental-state-meta">
                          <span className="mental-state-icon">
                            {item.emoji}
                          </span>
                          <div>
                            <div className="mental-state-name">
                              {item.state}
                            </div>
                            <div className="mental-state-subtitle">
                              {item.count} trades · Avg {positive ? "+" : ""}
                              {targetCurrencySymbol}
                              {Math.abs(item.avgPnl).toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                              })}
                            </div>
                          </div>
                        </div>
                        <div
                          className={
                            positive
                              ? "mental-state-score positive"
                              : "mental-state-score negative"
                          }
                        >
                          {positive ? "+" : ""}
                          {targetCurrencySymbol}
                          {Math.abs(item.totalPnl).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                          })}
                          <span className="mental-state-winrate">
                            Win {item.winRate}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="bar-chart-panel">
                  <div className="chart-subtitle chart-subtitle-alt">
                    Net Mindset P&L Bar Chart
                  </div>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart
                      data={mentalStateData}
                      margin={{ top: 8, right: 14, left: -12, bottom: 8 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke={gridStroke}
                      />
                      <XAxis
                        dataKey="state"
                        stroke={tickStroke}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: tickStroke }}
                      />
                      <YAxis
                        stroke={tickStroke}
                        tickLine={false}
                        tick={{ fill: tickStroke, fontSize: 10 }}
                      />
                      <Tooltip
                        formatter={(value) => [
                          String(targetCurrencySymbol) + String(value),
                          "Total P&L",
                        ]}
                        contentStyle={{
                          backgroundColor: isLight ? "#ffffff" : "#090d16",
                          border: isLight
                            ? "1px solid rgba(2,18,36,0.12)"
                            : "1px solid rgba(255,255,255,0.1)",
                          borderRadius: "12px",
                          color: isLight ? "#021124" : "#fff",
                        }}
                        itemStyle={{ color: isLight ? "#021124" : "#fff" }}
                      />
                      <Bar dataKey="totalPnl">
                        {mentalStateData.map((entry) => (
                          <Cell
                            key={entry.state}
                            fill={
                              entry.totalPnl >= 0
                                ? "rgba(16,185,129,0.45)"
                                : "rgba(244,63,94,0.45)"
                            }
                            stroke={entry.totalPnl >= 0 ? "#10b981" : "#f43f5e"}
                            strokeWidth={1}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
