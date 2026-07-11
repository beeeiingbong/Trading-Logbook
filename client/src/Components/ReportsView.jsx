import React from "react";
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { FileText, TrendingUp, ShieldAlert, CheckCircle2 } from "lucide-react";

export default function ReportsView({ trades }) {
  const calculateMetrics = () => {
    if (trades.length === 0) return null;

    const wins = trades.filter((t) => Number(t.profit) > 0);
    const losses = trades.filter((t) => Number(t.profit) < 0);
    const totalTrades = trades.length;
    const winRate = totalTrades > 0 ? (wins.length / totalTrades) * 100 : 0;

    const grossProfit = wins.reduce((sum, t) => sum + Number(t.profit), 0);
    const grossLoss = losses.reduce((sum, t) => sum + Number(t.profit), 0);
    const netProfit = grossProfit + grossLoss;
    const profitFactor =
      Math.abs(grossLoss) > 0
        ? grossProfit / Math.abs(grossLoss)
        : grossProfit > 0
          ? 99.9
          : 0;
    const avgWin = wins.length > 0 ? grossProfit / wins.length : 0;
    const avgLoss = losses.length > 0 ? grossLoss / losses.length : 0;
    const riskRewardRatio =
      Math.abs(avgLoss) > 0 ? avgWin / Math.abs(avgLoss) : 0;
    const winRateFrac = wins.length / totalTrades;
    const lossRateFrac = losses.length / totalTrades;
    const expectancy = winRateFrac * avgWin + lossRateFrac * avgLoss;

    return {
      totalTrades,
      winRate,
      grossProfit,
      grossLoss,
      netProfit,
      profitFactor,
      avgWin,
      avgLoss,
      riskRewardRatio,
      expectancy,
    };
  };

  const getInstrumentPerformance = () => {
    const map = {};
    trades.forEach((t) => {
      const symbol = t.instrument;
      if (!map[symbol]) {
        map[symbol] = { pnl: 0, count: 0, wins: 0 };
      }
      map[symbol].pnl += Number(t.profit);
      map[symbol].count += 1;
      if (t.outcome === "Win") map[symbol].wins += 1;
    });

    return Object.entries(map)
      .map(([symbol, stats]) => ({
        symbol,
        pnl: parseFloat(stats.pnl.toFixed(2)),
        count: stats.count,
        winRate: Math.round((stats.wins / stats.count) * 100),
      }))
      .sort((a, b) => b.pnl - a.pnl);
  };

  const getComplianceInsights = () => {
    const fomoTrades = trades.filter((t) =>
      (t.mentalStates || []).includes("FOMO"),
    );
    const revengeTrades = trades.filter((t) =>
      (t.mentalStates || []).includes("Frustrated"),
    );
    const disciplinedTrades = trades.filter((t) =>
      (t.mentalStates || []).some(
        (label) => label === "Disciplined" || label === "Focused & Calm",
      ),
    );

    const insights = [];

    if (fomoTrades.length > 0) {
      const fomoPnl = fomoTrades.reduce((sum, t) => sum + Number(t.profit), 0);
      insights.push({
        type: "alert",
        title: "FOMO Friction Detected",
        desc: `You logged ${fomoTrades.length} FOMO-style executions, producing $${fomoPnl.toLocaleString()}. Recommendation: wait for a retest or pullback before entering.`,
      });
    }

    if (revengeTrades.length > 0) {
      const revengePnl = revengeTrades.reduce(
        (sum, t) => sum + Number(t.profit),
        0,
      );
      insights.push({
        type: "alert",
        title: "Revenge Execution Patterns",
        desc: `Frustration-biased trades occurred ${revengeTrades.length} times, with net impact $${revengePnl.toLocaleString()}. Recommendation: stop trading after consecutive losses.`,
      });
    }

    if (disciplinedTrades.length > 0) {
      const discPnl = disciplinedTrades.reduce(
        (sum, t) => sum + Number(t.profit),
        0,
      );
      insights.push({
        type: "success",
        title: "Disciplined Trading Edge",
        desc: `Disciplined mental states contributed +$${discPnl.toLocaleString()} across ${disciplinedTrades.length} trades. Keep following your plan.`,
      });
    }

    return insights;
  };

  const metrics = calculateMetrics();
  const instrumentData = getInstrumentPerformance();
  const insights = getComplianceInsights();
  const bestAsset = instrumentData.length > 0 ? instrumentData[0] : null;
  const worstAsset =
    instrumentData.length > 1
      ? instrumentData[instrumentData.length - 1]
      : null;

  return (
    <div className="reports-view">
      <div className="section-header">
        <div className="section-tag">Analytical Ledger</div>
        <h2 className="section-title">Diagnostic Performance Reports</h2>
        <p className="section-copy">
          Detailed mathematical audits of risk-reward, compliance, profit
          factor, and asset performance.
        </p>
      </div>

      {!metrics ? (
        <div className="empty-panel">
          <FileText className="empty-icon" />
          <h3>No Diagnostic Data Yet</h3>
          <p>
            Log trades to unlock advanced performance reports and risk metrics.
          </p>
        </div>
      ) : (
        <div className="reports-grid">
          <div className="reports-main">
            <div className="glass-card report-metrics-card">
              <div className="report-card-header">
                <h3>Advanced Risk Audit Ledger</h3>
              </div>

              <div className="metrics-grid">
                <div className="metric-card">
                  <span>Net P&L</span>
                  <strong
                    className={metrics.netProfit >= 0 ? "positive" : "negative"}
                  >
                    {" "}
                    {metrics.netProfit >= 0 ? "+" : ""}$
                    {metrics.netProfit.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </strong>
                </div>
                <div className="metric-card">
                  <span>Profit Factor</span>
                  <strong
                    className={metrics.profitFactor >= 1.5 ? "positive" : ""}
                  >
                    {metrics.profitFactor.toFixed(2)}
                  </strong>
                </div>
                <div className="metric-card">
                  <span>Expectancy</span>
                  <strong
                    className={
                      metrics.expectancy >= 0 ? "positive" : "negative"
                    }
                  >
                    {metrics.expectancy >= 0 ? "+" : ""}$
                    {metrics.expectancy.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </strong>
                </div>
                <div className="metric-card">
                  <span>Average Win</span>
                  <strong className="positive">
                    +$
                    {metrics.avgWin.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </strong>
                </div>
                <div className="metric-card">
                  <span>Average Loss</span>
                  <strong className="negative">
                    -$
                    {Math.abs(metrics.avgLoss).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </strong>
                </div>
                <div className="metric-card">
                  <span>Risk-Reward Ratio</span>
                  <strong>{metrics.riskRewardRatio.toFixed(2)} : 1</strong>
                </div>
              </div>

              <div className="metric-summary-row">
                <div className="metric-chip positive">
                  Gross Profits: +${metrics.grossProfit.toLocaleString()}
                </div>
                <div className="metric-chip negative">
                  Gross Losses: -${Math.abs(metrics.grossLoss).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="glass-card report-insights-card">
              <div className="report-card-header">
                <h3>Trader Compliance Diagnostic Reports</h3>
              </div>
              {insights.length === 0 ? (
                <div className="report-insight clean-state">
                  <CheckCircle2 className="insight-icon" /> Zero psychological
                  alerts detected. Continue logging trades to strengthen
                  behavioral insights.
                </div>
              ) : (
                <div className="insights-list">
                  {insights.map((item) => (
                    <div
                      key={item.title}
                      className={`report-insight ${item.type}`}
                    >
                      {item.type === "alert" ? (
                        <ShieldAlert className="insight-icon" />
                      ) : (
                        <CheckCircle2 className="insight-icon" />
                      )}
                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside className="reports-aside">
            {bestAsset && (
              <div className="glass-card asset-card positive-card">
                <div className="asset-label">Top Asset</div>
                <div className="asset-name">{bestAsset.symbol}</div>
                <div className="asset-detail">
                  Win Rate {bestAsset.winRate}% · {bestAsset.count} trades
                </div>
                <div className="asset-value">
                  +${bestAsset.pnl.toLocaleString()}
                </div>
              </div>
            )}
            {worstAsset && (
              <div className="glass-card asset-card negative-card">
                <div className="asset-label">Bottom Asset</div>
                <div className="asset-name">{worstAsset.symbol}</div>
                <div className="asset-detail">
                  Win Rate {worstAsset.winRate}% · {worstAsset.count} trades
                </div>
                <div className="asset-value">
                  ${worstAsset.pnl.toLocaleString()}
                </div>
              </div>
            )}

            <div className="glass-card asset-chart-card">
              <div className="report-card-header">
                <h3>P&L by Asset Symbol</h3>
              </div>
              <div className="asset-chart-wrapper">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart
                    data={instrumentData}
                    margin={{ top: 8, right: 12, left: -12, bottom: 6 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.08)"
                    />
                    <XAxis
                      dataKey="symbol"
                      stroke="rgba(255,255,255,0.35)"
                      tickLine={false}
                    />
                    <YAxis stroke="rgba(255,255,255,0.35)" tickLine={false} />
                    <Tooltip
                      formatter={(value) => [`$${value}`, "P&L"]}
                      contentStyle={{
                        backgroundColor: "#090d16",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                        color: "#fff",
                      }}
                    />
                    <Bar dataKey="pnl">
                      {instrumentData.map((entry) => (
                        <Cell
                          key={entry.symbol}
                          fill={
                            entry.pnl >= 0
                              ? "rgba(16, 185, 129, 0.45)"
                              : "rgba(244, 63, 94, 0.45)"
                          }
                          stroke={entry.pnl >= 0 ? "#10b981" : "#f43f5e"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
