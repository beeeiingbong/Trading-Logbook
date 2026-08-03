import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  TrendingUp,
  TrendingDown,
  Layers,
  X,
} from "lucide-react";

export default function CalendarView({ trades }) {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDayTrades, setSelectedDayTrades] = useState(null);
  const USD_TO_INR = parseFloat(import.meta.env.VITE_USD_INR) || 82.5;
  const [targetCurrency, setTargetCurrency] = useState("USD");

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((prev) => prev - 1);
    } else {
      setCurrentMonth((prev) => prev - 1);
    }
    setSelectedDayTrades(null);
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((prev) => prev + 1);
    } else {
      setCurrentMonth((prev) => prev + 1);
    }
    setSelectedDayTrades(null);
  };

  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const calendarSlots = [];
  for (let i = 0; i < firstDayIndex; i += 1) calendarSlots.push(null);
  for (let d = 1; d <= totalDaysInMonth; d += 1) calendarSlots.push(d);

  const getTradesForDay = (day) => {
    return trades.filter((t) => {
      let d = null;
      if (t.tradeDate) {
        d = new Date(t.tradeDate);
      } else if (t.date) {
        d = new Date(t.date);
      }
      if (!d || isNaN(d.getTime())) return false;

      // Handle "YYYY-MM-DD" string formats to avoid timezone shifts
      const rawString =
        typeof t.tradeDate === "string"
          ? t.tradeDate
          : typeof t.date === "string"
            ? t.date
            : "";
      const match = rawString.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (match) {
        const y = parseInt(match[1], 10);
        const m = parseInt(match[2], 10) - 1; // 0-indexed month
        const dNum = parseInt(match[3], 10);
        return y === currentYear && m === currentMonth && dNum === day;
      }

      // Fallback to local timezone date components
      return (
        d.getFullYear() === currentYear &&
        d.getMonth() === currentMonth &&
        d.getDate() === day
      );
    });
  };

  const detectCurrency = (t) => {
    if (t.currency) return t.currency.toUpperCase();
    if (t.market && typeof t.market === "string") {
      if (t.market.toLowerCase().includes("indian")) return "INR";
    }
    return "USD";
  };

  const convert = (amount, fromCurrency, toCurrency) => {
    const a = Number(amount || 0);
    if (!a) return 0;
    const from = (fromCurrency || "USD").toUpperCase();
    const to = (toCurrency || "USD").toUpperCase();
    if (from === to) return a;
    if (from === "USD" && to === "INR") return a * USD_TO_INR;
    if (from === "INR" && to === "USD") return a / USD_TO_INR;
    return a;
  };

  const getDaySummary = (dayTrades) => {
    if (dayTrades.length === 0) return null;
    const netProfit = dayTrades.reduce((sum, t) => {
      const profitVal =
        t.profit !== undefined ? t.profit : t.pnl !== undefined ? t.pnl : 0;
      const from = detectCurrency(t);
      const converted = convert(profitVal, from, targetCurrency);
      return sum + Number(converted || 0);
    }, 0);

    let themeClass = "day-profit-positive";
    if (netProfit < 0) {
      themeClass = "day-profit-negative";
    } else if (netProfit === 0) {
      themeClass = "day-profit-even";
    }
    return { netProfit, themeClass };
  };

  return (
    <div className="calendar-panel">
      <div className="section-header calendar-header">
        <div>
          <div className="section-tag">Execution Calendar</div>
          <h2 className="section-title">Trading P&L Calendar</h2>
          <p className="section-copy">
            Track daily execution frequency, outcomes, and running P&L across
            calendar days.
          </p>
        </div>
        <div className="calendar-switcher">
          <button
            type="button"
            className="month-button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
          >
            <ChevronLeft />
          </button>
          <div className="month-label">
            {monthNames[currentMonth]} {currentYear}
          </div>
          <button
            type="button"
            className="month-button"
            onClick={handleNextMonth}
            aria-label="Next month"
          >
            <ChevronRight />
          </button>
        </div>
      </div>

      <div className="convert-toolbar">
        <div className="convert-label">Display P&L in:</div>
        <div className="currency-toggle">
          <button
            type="button"
            className={`currency-button ${targetCurrency === "USD" ? "active" : ""}`}
            onClick={() => setTargetCurrency("USD")}
          >
            USD
          </button>
          <button
            type="button"
            className={`currency-button ${targetCurrency === "INR" ? "active" : ""}`}
            onClick={() => setTargetCurrency("INR")}
          >
            INR
          </button>
        </div>
      </div>

      <div className="glass-card calendar-card">
        <div className="calendar-grid day-names">
          {daysOfWeek.map((day) => (
            <div key={day} className="calendar-day-name">
              {day}
            </div>
          ))}
        </div>
        <div className="calendar-grid day-cells">
          {calendarSlots.map((dayNum, idx) => {
            if (dayNum === null) {
              return (
                <div
                  key={`empty-${idx}`}
                  className="calendar-cell empty-cell"
                />
              );
            }
            const dayTrades = getTradesForDay(dayNum);
            const summary = getDaySummary(dayTrades);
            const isToday =
              today.getDate() === dayNum &&
              today.getMonth() === currentMonth &&
              today.getFullYear() === currentYear;

            const cellThemeClass = summary
              ? summary.netProfit > 0
                ? "calendar-cell-win"
                : summary.netProfit < 0
                  ? "calendar-cell-loss"
                  : "calendar-cell-even"
              : "";

            return (
              <button
                key={`day-${dayNum}`}
                type="button"
                className={`calendar-cell ${summary ? "calendar-cell-active" : ""} ${isToday ? "calendar-cell-today" : ""} ${cellThemeClass}`}
                onClick={() =>
                  dayTrades.length > 0 &&
                  setSelectedDayTrades({ day: dayNum, trades: dayTrades })
                }
              >
                <div className="calendar-cell-top">
                  <span className="day-number">{dayNum}</span>
                  {dayTrades.length > 0 && (
                    <span className="day-badge">x{dayTrades.length}</span>
                  )}
                </div>
                {summary ? (
                  <div className={`day-summary ${summary.themeClass}`}>
                    {summary.netProfit >= 0 ? "+" : ""}
                    {targetCurrency === "USD" ? "$" : "₹"}
                    {Number(summary.netProfit.toFixed(2)).toLocaleString()}
                  </div>
                ) : (
                  <div className="day-placeholder" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {selectedDayTrades && (
        <div className="glass-card selected-day-panel">
          <button
            type="button"
            className="panel-close"
            onClick={() => setSelectedDayTrades(null)}
          >
            <X />
          </button>
          <div className="section-header">
            <div className="section-tag">Daily Detail</div>
            <h3 className="section-title">
              Trades Logged on {monthNames[currentMonth]}{" "}
              {selectedDayTrades.day}, {currentYear}
            </h3>
            <p className="section-copy">
              Review {selectedDayTrades.trades.length} trade
              {selectedDayTrades.trades.length > 1 ? "s" : ""} for that day.
            </p>
          </div>
          <div className="day-trade-list">
            {selectedDayTrades.trades.map((trade) => {
              const profitVal =
                trade.profit !== undefined
                  ? Number(trade.profit)
                  : trade.pnl !== undefined
                    ? Number(trade.pnl)
                    : 0;
              const pctVal =
                trade.profitPercent !== undefined
                  ? Number(trade.profitPercent)
                  : trade.pnlPercentage !== undefined
                    ? Number(trade.pnlPercentage)
                    : 0;
              const isWin = profitVal > 0;
              const isLoss = profitVal < 0;
              const displayType = (trade.type || "")
                .toLowerCase()
                .includes("long")
                ? "Long"
                : "Short";
              return (
                <div key={trade.id || trade._id} className="day-trade-card">
                  <div className="day-trade-left">
                    <div
                      className={
                        isWin
                          ? "day-status win"
                          : isLoss
                            ? "day-status loss"
                            : "day-status even"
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
                    <div>
                      <div className="day-trade-title">{trade.instrument}</div>
                      <div className="day-trade-copy">
                        {displayType} • {trade.notes || "No notes written."}
                      </div>
                    </div>
                  </div>
                  <div className="day-trade-right">
                    <div className="day-trade-price">
                      {targetCurrency === "USD" ? "$" : "₹"}
                      {Number(
                        convert(
                          trade.entryPrice,
                          detectCurrency(trade),
                          targetCurrency,
                        ),
                      ).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      → {targetCurrency === "USD" ? "$" : "₹"}
                      {Number(
                        convert(
                          trade.exitPrice,
                          detectCurrency(trade),
                          targetCurrency,
                        ),
                      ).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                    <div
                      className={
                        profitVal >= 0
                          ? "day-trade-result positive"
                          : "day-trade-result negative"
                      }
                    >
                      {profitVal >= 0 ? "+" : ""}
                      {targetCurrency === "USD" ? "$" : "₹"}
                      {Number(
                        convert(
                          profitVal,
                          detectCurrency(trade),
                          targetCurrency,
                        ),
                      ).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      · {pctVal >= 0 ? "+" : ""}
                      {Number(pctVal).toFixed(2)}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
