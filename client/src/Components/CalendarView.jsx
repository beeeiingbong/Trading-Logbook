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
    const formattedMonth = String(currentMonth + 1).padStart(2, "0");
    const formattedDay = String(day).padStart(2, "0");
    const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`;
    return trades.filter((t) => t.date === dateStr);
  };

  const getDaySummary = (dayTrades) => {
    if (dayTrades.length === 0) return null;
    const netProfit = dayTrades.reduce(
      (sum, t) => sum + Number(t.profit || 0),
      0,
    );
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

            return (
              <button
                key={`day-${dayNum}`}
                type="button"
                className={`calendar-cell ${summary ? "calendar-cell-active" : ""} ${isToday ? "calendar-cell-today" : ""}`}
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
                    {" "}
                    {summary.netProfit >= 0 ? "+" : ""}$
                    {Math.round(summary.netProfit).toLocaleString()}{" "}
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
              const isWin = trade.outcome === "Win";
              const isLoss = trade.outcome === "Loss";
              return (
                <div key={trade.id} className="day-trade-card">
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
                        {trade.type === "Buy/Long" ? "Long" : "Short"} •{" "}
                        {trade.notes || "No notes written."}
                      </div>
                    </div>
                  </div>
                  <div className="day-trade-right">
                    <div className="day-trade-price">
                      ${trade.entryPrice.toLocaleString()} → $
                      {trade.exitPrice.toLocaleString()}
                    </div>
                    <div
                      className={
                        trade.profit >= 0
                          ? "day-trade-result positive"
                          : "day-trade-result negative"
                      }
                    >
                      {trade.profit >= 0 ? "+" : ""}$
                      {Number(trade.profit).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{" "}
                      · {trade.profitPercent >= 0 ? "+" : ""}
                      {Number(trade.profitPercent).toFixed(2)}%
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
