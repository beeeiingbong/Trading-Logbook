import React from "react";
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

// The API returns trades shaped like { pnl, pnlPercentage, tradeDate, ... } —
// not { profit, date, ... }. Reading the wrong field name doesn't throw,
// it just silently evaluates to 0/undefined, which is why the equity curve
// and psychology totals were flat. These two helpers are the single place
// that resolves both the current API shape and the older demo-data shape.
const getPnl = (trade) =>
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

export default function AnalyticsView({ trades, theme }) {
  const isLight = theme === "light";
  const gridStroke = isLight
    ? "rgba(2, 18, 36, 0.08)"
    : "rgba(255, 255, 255, 0.08)";
  const tickStroke = isLight
    ? "rgba(2, 18, 36, 0.5)"
    : "rgba(255, 255, 255, 0.35)";

  const getEquityData = () => {
    if (trades.length === 0) return [];
    const sorted = [...trades].sort(
      (a, b) => getDateValue(a) - getDateValue(b),
    );
    let runningSum = 0;
    return sorted.map((t, idx) => {
      const profit = getPnl(t);
      runningSum += profit;
      return {
        tradeIndex: idx + 1,
        tradeName: `#${idx + 1} (${t.instrument})`,
        date: getDateLabel(t),
        profit: parseFloat(profit.toFixed(2)),
        balance: parseFloat(runningSum.toFixed(2)),
      };
    });
  };

  const getOutcomeData = () => {
    const wins = trades.filter((t) => t.outcome === "Win").length;
    const losses = trades.filter((t) => t.outcome === "Loss").length;
    const be = trades.filter((t) => t.outcome === "Break-even").length;

    return [
      { name: "Wins", value: wins, color: "#10b981" },
      { name: "Losses", value: losses, color: "#f43f5e" },
      { name: "Break-even", value: be, color: "#00c8ff" },
    ].filter((item) => item.value > 0);
  };

  const getMentalStateImpact = () => {
    const stateMap = {};
    PRESET_MENTAL_STATES.forEach((state) => {
      stateMap[state.label] = { totalPnl: 0, count: 0, wins: 0 };
    });

    trades.forEach((t) => {
      const profit = getPnl(t);
      (t.mentalStates || []).forEach((stateLabel) => {
        if (!stateMap[stateLabel]) {
          stateMap[stateLabel] = { totalPnl: 0, count: 0, wins: 0 };
        }
        stateMap[stateLabel].count += 1;
        stateMap[stateLabel].totalPnl += profit;
        if (t.outcome === "Win") {
          stateMap[stateLabel].wins += 1;
        }
      });
    });

    return Object.entries(stateMap)
      .map(([label, stats]) => ({
        state: label,
        totalPnl: parseFloat(stats.totalPnl.toFixed(2)),
        avgPnl:
          stats.count > 0
            ? parseFloat((stats.totalPnl / stats.count).toFixed(2))
            : 0,
        count: stats.count,
        winRate:
          stats.count > 0 ? Math.round((stats.wins / stats.count) * 100) : 0,
        emoji:
          PRESET_MENTAL_STATES.find((s) => s.label === label)?.emoji || "💭",
      }))
      .filter((item) => item.count > 0)
      .sort((a, b) => b.totalPnl - a.totalPnl);
  };

  const equityData = getEquityData();
  const outcomeData = getOutcomeData();
  const mentalStateData = getMentalStateImpact();
  const netBalance = equityData[equityData.length - 1]?.balance || 0;

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="tooltip-card">
          <p className="tooltip-label">
            {data.date || `Trade ${data.tradeIndex}`}
          </p>
          <p>
            P&L:{" "}
            <span
              className={
                data.profit >= 0 ? "tooltip-positive" : "tooltip-negative"
              }
            >
              {data.profit >= 0 ? "+" : ""}${data.profit.toLocaleString()}
            </span>
          </p>
          <p className="tooltip-small">
            Running Equity: <strong>${data.balance.toLocaleString()}</strong>
          </p>
        </div>
      );
    }
    return null;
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

      {trades.length === 0 ? (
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
                Net Balance: {netBalance >= 0 ? "+" : ""}$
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
                        : "rgba(255, 255, 255, 0.15)",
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
                    formatter={(value) => [`${value} trades`, "Count"]}
                    contentStyle={{
                      backgroundColor: isLight ? "#ffffff" : "#090d16",
                      border: isLight
                        ? "1px solid rgba(2, 18, 36, 0.12)"
                        : "1px solid rgba(255, 255, 255, 0.1)",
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
                        className={
                          positive
                            ? "mental-state-item positive"
                            : "mental-state-item negative"
                        }
                        key={item.state}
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
                              {item.count} trades · Avg {positive ? "+" : ""}$
                              {item.avgPnl}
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
                          {positive ? "+" : ""}${item.totalPnl.toLocaleString()}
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
                        formatter={(value) => [`$${value}`, "Total P&L"]}
                        contentStyle={{
                          backgroundColor: isLight ? "#ffffff" : "#090d16",
                          border: isLight
                            ? "1px solid rgba(2, 18, 36, 0.12)"
                            : "1px solid rgba(255, 255, 255, 0.1)",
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
                                ? "rgba(16, 185, 129, 0.45)"
                                : "rgba(244, 63, 94, 0.45)"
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
