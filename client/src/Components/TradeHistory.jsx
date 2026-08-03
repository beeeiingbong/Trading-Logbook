import React, { useState, useEffect } from "react";
import {
  Search,
  Trash2,
  Edit,
  Calendar,
  Download,
  FileText,
  Maximize2,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  ChevronUp,
  Inbox,
  X,
  Layers,
  Brain,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

export default function TradeHistory({
  trades: propTrades,
  onDeleteTrade,
  onClearAll,
  onLoadDemo,
  onEditTrade,
}) {
  const [trades, setTrades] = useState(propTrades || []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterOutcome, setFilterOutcome] = useState("All");
  const [filterMarket, setFilterMarket] = useState("All");
  const [filterTradingType, setFilterTradingType] = useState("All");
  const [expandedTradeId, setExpandedTradeId] = useState(null);
  const [selectedLightboxImage, setSelectedLightboxImage] = useState(null);

  const API_BASE =
    import.meta.env.VITE_API_BASE ||
    (import.meta.env.DEV ? "http://localhost:3000" : "");

  // Synchronize internal state if propTrades change
  useEffect(() => {
    if (propTrades) {
      setTrades(propTrades);
    }
  }, [propTrades]);

  // Helper to resolve absolute upload paths
  const getFullImageUrl = (imagePath) => {
    if (!imagePath) return "";
    if (
      imagePath.startsWith("http://") ||
      imagePath.startsWith("https://") ||
      imagePath.startsWith("data:")
    ) {
      return imagePath;
    }
    const prefix = imagePath.startsWith("/") ? "" : "/";
    return `${API_BASE}${prefix}${imagePath}`;
  };

  // Fetch trades from GET /api/trades on mount
  const fetchTrades = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/api/trades`);
      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }
      const data = await response.json();
      setTrades(data);
    } catch (err) {
      setError("Failed to fetch trade logs from API.");
    } finally {
      setLoading(false);
    }
  };

  // load trades when component mounts
  useEffect(() => {
    fetchTrades();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this log entry?")) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/trades/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete trade.");
      setTrades((prev) => prev.filter((t) => t.id !== id && t._id !== id));
      if (onDeleteTrade) onDeleteTrade(id);
    } catch (err) {
      alert(err.message || "Failed to delete trade.");
    } finally {
      setLoading(false);
    }
  };

  const handleLoadDemoTrades = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/api/trades/demo`, {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error("Failed to seed demo trades.");
      }
      const data = await response.json();
      const loadedTrades = data.trades || data;
      setTrades(loadedTrades);
      if (onLoadDemo) {
        onLoadDemo();
      }
    } catch (err) {
      setError("Failed to load demo trades.");
    } finally {
      setLoading(false);
    }
  };

  const filteredTrades = trades.filter((trade) => {
    const matchesSearch = (trade.instrument || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesOutcome =
      filterOutcome === "All" || trade.outcome === filterOutcome;
    const matchesMarket =
      filterMarket === "All" ||
      (trade.market || "Indian Market") === filterMarket;
    const matchesTradingType =
      filterTradingType === "All" ||
      (trade.tradingType || "Intraday") === filterTradingType;

    return (
      matchesSearch && matchesOutcome && matchesMarket && matchesTradingType
    );
  });

  const toggleExpand = (id) => {
    setExpandedTradeId((prev) => (prev === id ? null : id));
  };

  const handleExportExcel = async () => {
    if (trades.length === 0) return;

    try {
      const response = await fetch(`${API_BASE}/api/trades/export`);
      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }
      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = downloadUrl;
      anchor.download = `tradelog-export-${new Date().toISOString().split("T")[0]}.xlsx`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      alert(error.message || "Failed to export trade log.");
    }
  };

  const getMarketBadgeIcon = (m) => {
    switch (m) {
      case "Indian Market":
        return "🇮🇳";
      case "Forex":
        return "💱";
      case "Commodity":
        return "🛢️";
      case "Crypto":
        return "₿";
      default:
        return "🌐";
    }
  };

  return (
    <div id="trade-history-panel" className="trade-history-panel">
      <div className="section-header">
        <div>
          <div className="section-label">Trade Log</div>
          <h2 className="section-title">Trading Journal</h2>
          <p className="section-copy">
            Review past executions, market segments, outcomes, and state-driven
            reflections.
          </p>
        </div>

        <div className="history-actions">
          {!loading && !error && trades.length > 0 ? (
            <button
              id="btn-export-excel"
              type="button"
              className="button-secondary"
              onClick={handleExportExcel}
            >
              <Download className="icon-small" /> Export Excel
            </button>
          ) : null}
          {!loading && !error && trades.length > 0 ? (
            <button
              id="btn-export-docx"
              type="button"
              className="button-secondary"
              onClick={async () => {
                try {
                  const resp = await fetch(
                    `${API_BASE}/api/trades/export/docx`,
                  );
                  if (!resp.ok) throw new Error(`Server ${resp.status}`);
                  const blob = await resp.blob();
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `tradelog-export-${new Date().toISOString().split("T")[0]}.docx`;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  URL.revokeObjectURL(url);
                } catch (err) {
                  alert("Failed to export Word document.");
                }
              }}
            >
              <FileText className="icon-small" /> Export Word
            </button>
          ) : (
            !loading &&
            !error && (
              <button
                id="btn-load-demo-history"
                type="button"
                className="button-primary"
                onClick={handleLoadDemoTrades}
              >
                Load demo trades
              </button>
            )
          )}
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <Loader2 className="spinner-icon" />
          <p className="loading-copy">Loading trades from database…</p>
        </div>
      ) : error ? (
        <div className="alert-banner alert-error">
          <div className="alert-icon">
            <AlertCircle className="icon-medium" />
          </div>
          <div className="alert-copy">
            <div className="alert-label">Connection error</div>
            <p className="alert-text">{error}</p>
            <button
              type="button"
              onClick={fetchTrades}
              className="button-secondary retry-button"
            >
              <RefreshCw className="icon-small" />
              Retry connection
            </button>
          </div>
        </div>
      ) : (
        <>
          {trades.length > 0 && (
            <div className="history-controls">
              <div className="search-input-wrapper">
                <Search className="icon-small search-icon" />
                <input
                  id="search-input"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by instrument symbol (e.g. NIFTY, BTC)"
                  className="search-input"
                />
              </div>

              {/* Market Segment Filter */}
              <div className="filter-group-row">
                <span className="filter-row-label">Market:</span>
                <div className="outcome-filters">
                  {["All", "Indian Market", "Forex", "Commodity", "Crypto"].map(
                    (m) => (
                      <button
                        key={m}
                        type="button"
                        className={
                          filterMarket === m
                            ? "filter-button active"
                            : "filter-button"
                        }
                        onClick={() => setFilterMarket(m)}
                      >
                        {m === "All"
                          ? "All Markets"
                          : `${getMarketBadgeIcon(m)} ${m}`}
                      </button>
                    ),
                  )}
                </div>
              </div>

              {/* Trading Type Filter */}
              <div className="filter-group-row">
                <span className="filter-row-label">Type:</span>
                <div className="outcome-filters">
                  {[
                    "All",
                    "Investment",
                    "Intraday",
                    "Futures & Options",
                    "Futures",
                  ].map((tt) => (
                    <button
                      key={tt}
                      type="button"
                      className={
                        filterTradingType === tt
                          ? "filter-button active"
                          : "filter-button"
                      }
                      onClick={() => setFilterTradingType(tt)}
                    >
                      {tt === "All" ? "All Types" : tt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Outcome Filter */}
              <div className="filter-group-row">
                <span className="filter-row-label">Outcome:</span>
                <div className="outcome-filters">
                  {[
                    { label: "All Outcomes", value: "All" },
                    { label: "Win", value: "Win" },
                    { label: "Loss", value: "Loss" },
                    { label: "Break-even", value: "Break-even" },
                  ].map((item) => (
                    <button
                      key={item.value}
                      id={`filter-${item.value}`}
                      type="button"
                      className={
                        filterOutcome === item.value
                          ? "filter-button active"
                          : "filter-button"
                      }
                      onClick={() => setFilterOutcome(item.value)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {filteredTrades.length === 0 ? (
            <div id="history-empty" className="empty-panel history-empty">
              <Inbox className="empty-icon" />
              <h3>
                {trades.length === 0
                  ? "No trades logged"
                  : "No trades match your search filters."}
              </h3>
              <p>
                {trades.length === 0
                  ? "Use Log Entry to record your first trade or load sample trades."
                  : "Try broadening the search or reset the filter."}
              </p>
              {trades.length === 0 && (
                <button
                  id="btn-populate-demo-empty"
                  type="button"
                  className="button-primary"
                  onClick={handleLoadDemoTrades}
                >
                  Populate demo trade log
                </button>
              )}
            </div>
          ) : (
            <div className="trade-list">
              {filteredTrades.map((trade) => {
                const id = trade.id || trade._id || "";
                const isExpanded = expandedTradeId === id;
                const isWin = trade.outcome === "Win";
                const isLoss = trade.outcome === "Loss";
                const isLong =
                  trade.type === "Buy/Long" || trade.type === "Long";

                const tradeProfit =
                  trade.profit !== undefined
                    ? trade.profit
                    : trade.pnl !== undefined
                      ? trade.pnl
                      : 0;
                const tradeProfitPercent =
                  trade.profitPercent !== undefined
                    ? trade.profitPercent
                    : trade.pnlPercentage !== undefined
                      ? trade.pnlPercentage
                      : 0;

                const dateLabel =
                  trade.date ||
                  (trade.tradeDate &&
                    (typeof trade.tradeDate === "string"
                      ? trade.tradeDate.split("T")[0]
                      : trade.tradeDate.$date?.split("T")[0])) ||
                  "";

                const tradeMarket = trade.market || "Indian Market";
                const tradeType = trade.tradingType || "Intraday";
                const currSymbol = trade.currency === "USD" ? "$" : "₹";

                return (
                  <div
                    key={id}
                    id={`trade-card-${id}`}
                    className={
                      isExpanded ? "trade-card expanded" : "trade-card"
                    }
                  >
                    <div
                      className="trade-card-header"
                      onClick={() => toggleExpand(id)}
                    >
                      <div className="trade-card-main">
                        <div
                          className={
                            isWin
                              ? "trade-pill win"
                              : isLoss
                                ? "trade-pill loss"
                                : "trade-pill even"
                          }
                        >
                          {isWin ? (
                            <TrendingUp />
                          ) : isLoss ? (
                            <TrendingDown />
                          ) : (
                            <Layers />
                          )}
                        </div>
                        <div className="trade-card-title-group">
                          <div className="trade-card-title">
                            <span className="trade-instrument">
                              {trade.instrument}
                            </span>
                            <span className="market-badge">
                              {getMarketBadgeIcon(tradeMarket)} {tradeMarket}
                            </span>
                            <span className="trading-type-badge">
                              {tradeType}
                            </span>
                            <span
                              className={
                                isLong ? "trade-tag long" : "trade-tag short"
                              }
                            >
                              {isLong ? "Long" : "Short"}
                            </span>
                          </div>
                          <div className="trade-card-subtitle">
                            <Calendar className="label-icon" /> {dateLabel}
                            {trade.quantity && (
                              <span className="qty-tag">
                                • Qty/Lot: {trade.quantity}
                              </span>
                            )}
                            {trade.optionType && trade.optionType !== "N/A" && (
                              <span className="option-tag">
                                • {trade.optionType}{" "}
                                {trade.strikePrice
                                  ? `@ ${trade.strikePrice}`
                                  : ""}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="trade-card-summary">
                        <div className="trade-summary-figures">
                          <div
                            className={
                              tradeProfit >= 0
                                ? "trade-profit positive"
                                : "trade-profit negative"
                            }
                          >
                            {tradeProfit >= 0 ? "+" : ""}
                            {currSymbol}
                            {Number(tradeProfit).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </div>
                          <div
                            className={
                              tradeProfitPercent >= 0
                                ? "trade-percent positive"
                                : "trade-percent negative"
                            }
                          >
                            {tradeProfitPercent >= 0 ? "+" : ""}
                            {Number(tradeProfitPercent).toFixed(2)}%
                          </div>
                        </div>
                        <div className="expand-icon">
                          {isExpanded ? <ChevronUp /> : <ChevronDown />}
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="trade-card-details">
                        <div className="detail-meta-grid">
                          <div className="meta-item">
                            <span className="meta-label">Entry price</span>
                            <span className="meta-value">
                              {currSymbol}
                              {Number(trade.entryPrice || 0).toLocaleString()}
                            </span>
                          </div>
                          <div className="meta-item">
                            <span className="meta-label">Exit price</span>
                            <span className="meta-value">
                              {currSymbol}
                              {Number(trade.exitPrice || 0).toLocaleString()}
                            </span>
                          </div>
                          <div className="meta-item">
                            <span className="meta-label">
                              Quantity / Lot Size
                            </span>
                            <span className="meta-value">
                              {trade.quantity || 1}
                            </span>
                          </div>
                          {trade.strikePrice ? (
                            <div className="meta-item">
                              <span className="meta-label">
                                Option Strike & Type
                              </span>
                              <span className="meta-value">
                                {trade.strikePrice} ({trade.optionType})
                              </span>
                            </div>
                          ) : null}
                        </div>

                        {trade.notes && (
                          <div className="detail-block">
                            <div className="detail-label">
                              Trade reflections
                            </div>
                            <p className="detail-quote">{trade.notes}</p>
                          </div>
                        )}

                        {(trade.mentalStates || []).length > 0 && (
                          <div className="detail-block">
                            <div className="detail-label">
                              <Brain className="label-icon accent" />
                              Psychological footprint
                            </div>
                            <div className="state-badges">
                              {(trade.mentalStates || []).map((state, idx) => (
                                <span className="state-badge" key={idx}>
                                  {state}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {(trade.mentalStateImages || []).length > 0 && (
                          <div className="detail-block">
                            <div className="detail-label">Chart proof</div>
                            <div className="image-grid">
                              {(trade.mentalStateImages || []).map(
                                (img, imgIdx) => {
                                  const resolvedUrl = getFullImageUrl(img);
                                  return (
                                    <button
                                      key={imgIdx}
                                      type="button"
                                      className="image-thumb"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedLightboxImage(resolvedUrl);
                                      }}
                                    >
                                      <img
                                        src={resolvedUrl}
                                        alt={`Screenshot ${imgIdx + 1}`}
                                        referrerPolicy="no-referrer"
                                      />
                                      <div className="image-overlay">
                                        <Maximize2 className="icon-small" />
                                      </div>
                                    </button>
                                  );
                                },
                              )}
                            </div>
                          </div>
                        )}

                        <div className="detail-footer">
                          <div className="detail-footer-tags">
                            <span className="footer-tag market">
                              {getMarketBadgeIcon(tradeMarket)} {tradeMarket}
                            </span>
                            <span className="footer-tag type">{tradeType}</span>
                            <span
                              className={
                                isLong ? "footer-tag long" : "footer-tag short"
                              }
                            >
                              {trade.type?.toUpperCase()}
                            </span>
                            <span
                              className={
                                isWin
                                  ? "footer-tag outcome-win"
                                  : isLoss
                                    ? "footer-tag outcome-loss"
                                    : "footer-tag outcome-even"
                              }
                            >
                              {trade.outcome?.toUpperCase()}
                            </span>
                          </div>
                          <button
                            id={`btn-delete-trade-${id}`}
                            type="button"
                            className="button-danger small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(id);
                            }}
                          >
                            <Trash2 className="icon-small" /> Delete log
                          </button>
                          <button
                            id={`btn-edit-trade-${id}`}
                            type="button"
                            className="button-secondary small"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (typeof onEditTrade === "function")
                                onEditTrade(trade);
                            }}
                          >
                            <Edit className="icon-small" /> Edit
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {selectedLightboxImage && (
        <div
          id="lightbox-modal"
          className="lightbox-backdrop"
          onClick={() => setSelectedLightboxImage(null)}
        >
          <button
            id="btn-lightbox-close"
            type="button"
            className="lightbox-close"
            onClick={() => setSelectedLightboxImage(null)}
          >
            <X className="icon-medium" />
          </button>
          <img
            src={selectedLightboxImage}
            alt="Expanded screenshot"
            onClick={(e) => e.stopPropagation()}
            referrerPolicy="no-referrer"
          />
        </div>
      )}
    </div>
  );
}
