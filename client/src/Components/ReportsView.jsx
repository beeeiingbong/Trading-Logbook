import React, { useMemo, useState } from "react";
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

export default function ReportsView({ trades, theme }) {
  const [currencyMode, setCurrencyMode] = useState("separate");

  // Exchange rate: USD -> INR (use Vite env if provided)
  const USD_TO_INR =
    import.meta.env && import.meta.env.VITE_USD_INR
      ? Number(import.meta.env.VITE_USD_INR)
      : 82.5;

  const convert = (amount, fromCurrency, toCurrency) => {
    if (amount === undefined || amount === null) return 0;
    if (fromCurrency === toCurrency) return Number(amount) || 0;
    if (fromCurrency === "USD" && toCurrency === "INR") {
      return Number(amount) * USD_TO_INR;
    }
    if (fromCurrency === "INR" && toCurrency === "USD") {
      return Number(amount) / USD_TO_INR;
    }
    return Number(amount) || 0;
  };
  const isLight = theme === "light";
  const gridStroke = isLight
    ? "rgba(2, 18, 36, 0.08)"
    : "rgba(255, 255, 255, 0.08)";
  const tickStroke = isLight
    ? "rgba(2, 18, 36, 0.5)"
    : "rgba(255, 255, 255, 0.35)";

  const getPnl = (t) => {
    if (!t) return 0;
    const val =
      t.profit !== undefined ? t.profit : t.pnl !== undefined ? t.pnl : 0;
    return Number(val) || 0;
  };
  const calculateMetrics = useMemo(() => {
    if (!trades || trades.length === 0) return null;

    // Helper to determine currency for a trade
    const tradeCurrency = (t) => {
      if (t.currency) return t.currency;
      return t.market === "Indian Market" ? "INR" : "USD";
    };

    // Build arrays with values converted as per currencyMode
    const normalized = trades.map((t) => {
      const raw = getPnl(t);
      const curr = tradeCurrency(t) || "INR";
      if (currencyMode === "separate") {
        return { value: raw, currency: curr, trade: t };
      }
      // convert mode: target is either USD or INR
      const target = currencyMode === "convertToUSD" ? "USD" : "INR";
      const converted = convert(raw, curr, target);
      return { value: converted, currency: target, trade: t };
    });

    if (currencyMode === "separate") {
      const inrTrades = normalized.filter((n) => n.currency === "INR");
      const usdTrades = normalized.filter((n) => n.currency === "USD");

      const sum = (arr) => arr.reduce((s, i) => s + Number(i.value || 0), 0);

      const inrGrossProfit = sum(inrTrades.filter((i) => i.value > 0));
      const inrGrossLoss = sum(inrTrades.filter((i) => i.value < 0));
      const usdGrossProfit = sum(usdTrades.filter((i) => i.value > 0));
      const usdGrossLoss = sum(usdTrades.filter((i) => i.value < 0));

      const totalTrades = trades.length;
      const wins = normalized.filter((n) => n.value > 0).length;
      const losses = normalized.filter((n) => n.value < 0).length;

      const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;

      return {
        mode: "separate",
        totalTrades,
        winRate,
        inr: {
          grossProfit: inrGrossProfit,
          grossLoss: inrGrossLoss,
        },
        usd: {
          grossProfit: usdGrossProfit,
          grossLoss: usdGrossLoss,
        },
      };
    }

    // Converted single-currency metrics
    const wins = normalized.filter((n) => n.value > 0);
    const losses = normalized.filter((n) => n.value < 0);
    const totalTrades = normalized.length;
    const winRate = totalTrades > 0 ? (wins.length / totalTrades) * 100 : 0;
    const grossProfit = wins.reduce((s, i) => s + Number(i.value || 0), 0);
    const grossLoss = losses.reduce((s, i) => s + Number(i.value || 0), 0);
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
      mode: currencyMode,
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
      targetCurrency: currencyMode === "convertToUSD" ? "USD" : "INR",
    };
  }, [trades, currencyMode]);

  const getInstrumentPerformance = () => {
    const map = {};
    trades.forEach((t) => {
      const symbol = t.instrument;
      if (!symbol) return;
      if (!map[symbol]) {
        map[symbol] = { pnl: 0, count: 0, wins: 0 };
      }
      map[symbol].pnl += getPnl(t);
      map[symbol].count += 1;
      if (t.outcome === "Win" || getPnl(t) > 0) map[symbol].wins += 1;
    });

    return Object.entries(map)
      .map(([symbol, stats]) => ({
        symbol,
        pnl: parseFloat(stats.pnl.toFixed(2)),
        count: stats.count,
        winRate:
          stats.count > 0 ? Math.round((stats.wins / stats.count) * 100) : 0,
      }))
      .sort((a, b) => b.pnl - a.pnl);
  };

  const getComplianceInsights = () => {
    // FOMO / Greedy Execution
    const fomoTrades = trades.filter((t) =>
      (t.mentalStates || []).includes("Greedy"),
    );
    // Fear / Hesitation Execution
    const fearTrades = trades.filter((t) =>
      (t.mentalStates || []).includes("Fear"),
    );
    // Disciplined Execution
    const disciplinedTrades = trades.filter((t) =>
      (t.mentalStates || []).some((label) =>
        ["Focus", "Patience", "Calm", "Confidence", "Adapt"].includes(label),
      ),
    );

    const insights = [];

    if (fomoTrades.length > 0) {
      const fomoPnl = fomoTrades.reduce((sum, t) => sum + getPnl(t), 0);
      insights.push({
        type: "alert",
        title: "FOMO & Greed Friction",
        desc: `You logged ${fomoTrades.length} greed-biased execution(s), with net impact of ${fomoPnl >= 0 ? "+" : "-"}$${Math.abs(fomoPnl).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. Recommendation: Wait for clear setup triggers and stop chasing momentum past key levels.`,
      });
    }

    if (fearTrades.length > 0) {
      const fearPnl = fearTrades.reduce((sum, t) => sum + getPnl(t), 0);
      insights.push({
        type: "alert",
        title: "Fear & Hesitation Friction",
        desc: `Hesitation-biased trades occurred ${fearTrades.length} time(s), with net impact of ${fearPnl >= 0 ? "+" : "-"}$${Math.abs(fearPnl).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. Recommendation: Define risk boundaries before entering, and trust your pre-defined system.`,
      });
    }

    if (disciplinedTrades.length > 0) {
      const discPnl = disciplinedTrades.reduce((sum, t) => sum + getPnl(t), 0);
      insights.push({
        type: "success",
        title: "Disciplined Trading Edge",
        desc: `Disciplined states (Focus, Calm, Patience, Confidence, Adapt) contributed ${discPnl >= 0 ? "+" : "-"}$${Math.abs(discPnl).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} across ${disciplinedTrades.length} execution(s). Keep up the process-driven behavior.`,
      });
    }

    return insights;
  };

  const metrics = calculateMetrics;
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
              <div className="report-control-row">
                <label>Currency Mode:</label>
                <div className="currency-toggle">
                  <button
                    className={currencyMode === "separate" ? "active" : ""}
                    onClick={() => setCurrencyMode("separate")}
                  >
                    Separate
                  </button>
                  <button
                    className={currencyMode === "convertToUSD" ? "active" : ""}
                    onClick={() => setCurrencyMode("convertToUSD")}
                  >
                    Convert → USD
                  </button>
                  <button
                    className={currencyMode === "convertToINR" ? "active" : ""}
                    onClick={() => setCurrencyMode("convertToINR")}
                  >
                    Convert → INR
                  </button>
                </div>
              </div>

              {metrics.mode === "separate" ? (
                <>
                  <div className="metrics-grid">
                    <div className="metric-card">
                      <span>Total Trades</span>
                      <strong>{metrics.totalTrades}</strong>
                    </div>
                    <div className="metric-card">
                      <span>Win Rate</span>
                      <strong>{metrics.winRate.toFixed(1)}%</strong>
                    </div>
                    <div className="metric-card">
                      <span>INR Gross P&L</span>
                      <strong className="positive">
                        +₹
                        {metrics.inr.grossProfit.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                        })}
                      </strong>
                    </div>
                    <div className="metric-card">
                      <span>INR Gross Loss</span>
                      <strong className="negative">
                        -₹
                        {Math.abs(metrics.inr.grossLoss).toLocaleString(
                          undefined,
                          { minimumFractionDigits: 2 },
                        )}
                      </strong>
                    </div>
                    <div className="metric-card">
                      <span>USD Gross P&L</span>
                      <strong className="positive">
                        +$
                        {metrics.usd.grossProfit.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                        })}
                      </strong>
                    </div>
                    <div className="metric-card">
                      <span>USD Gross Loss</span>
                      <strong className="negative">
                        -$
                        {Math.abs(metrics.usd.grossLoss).toLocaleString(
                          undefined,
                          { minimumFractionDigits: 2 },
                        )}
                      </strong>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="metrics-grid">
                    <div className="metric-card">
                      <span>Net P&L</span>
                      <strong
                        className={
                          metrics.netProfit >= 0 ? "positive" : "negative"
                        }
                      >
                        {metrics.netProfit >= 0 ? "+" : "-"}
                        {metrics.targetCurrency === "USD" ? "$" : "₹"}
                        {Math.abs(metrics.netProfit).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </strong>
                    </div>
                    <div className="metric-card">
                      <span>Profit Factor</span>
                      <strong
                        className={
                          metrics.profitFactor >= 1.5 ? "positive" : ""
                        }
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
                        {metrics.expectancy >= 0 ? "+" : "-"}
                        {metrics.targetCurrency === "USD" ? "$" : "₹"}
                        {Math.abs(metrics.expectancy).toLocaleString(
                          undefined,
                          {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          },
                        )}
                      </strong>
                    </div>
                    <div className="metric-card">
                      <span>Average Win</span>
                      <strong className="positive">
                        {metrics.targetCurrency === "USD" ? "$" : "₹"}
                        {metrics.avgWin.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </strong>
                    </div>
                    <div className="metric-card">
                      <span>Average Loss</span>
                      <strong className="negative">
                        -{metrics.targetCurrency === "USD" ? "$" : "₹"}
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
                      Gross Profits:{" "}
                      {metrics.targetCurrency === "USD" ? "$" : "₹"}
                      {metrics.grossProfit.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })}
                    </div>
                    <div className="metric-chip negative">
                      Gross Losses: -
                      {metrics.targetCurrency === "USD" ? "$" : "₹"}
                      {Math.abs(metrics.grossLoss).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })}
                    </div>
                  </div>
                </>
              )}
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
                  {bestAsset.pnl >= 0 ? "+" : "-"}$
                  {Math.abs(bestAsset.pnl).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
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
                  {worstAsset.pnl >= 0 ? "+" : "-"}$
                  {Math.abs(worstAsset.pnl).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                  })}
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
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis
                      dataKey="symbol"
                      stroke={tickStroke}
                      tickLine={false}
                      tick={{ fill: tickStroke, fontSize: 10 }}
                    />
                    <YAxis
                      stroke={tickStroke}
                      tickLine={false}
                      tick={{ fill: tickStroke, fontSize: 10 }}
                    />
                    <Tooltip
                      formatter={(value) => [`$${value}`, "P&L"]}
                      contentStyle={{
                        backgroundColor: isLight ? "#ffffff" : "#090d16",
                        border: isLight
                          ? "1px solid rgba(2, 18, 36, 0.12)"
                          : "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                        color: isLight ? "#021124" : "#fff",
                      }}
                      itemStyle={{ color: isLight ? "#021124" : "#fff" }}
                    />
                    <Bar dataKey="pnl">
                      {instrumentData.map((entry) => (
                        <Cell
                          key={entry.symbol}
                          fill={
                            entry.pnl >= 0
                              ? isLight
                                ? "rgba(22, 163, 74, 0.45)"
                                : "rgba(16, 185, 129, 0.45)"
                              : isLight
                                ? "rgba(220, 38, 38, 0.45)"
                                : "rgba(244, 63, 94, 0.45)"
                          }
                          stroke={
                            entry.pnl >= 0
                              ? isLight
                                ? "#16a34a"
                                : "#10b981"
                              : isLight
                                ? "#dc2626"
                                : "#f43f5e"
                          }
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
