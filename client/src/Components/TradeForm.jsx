import React, { useEffect, useRef, useState } from "react";

const PRESET_MENTAL_STATES = [
  {
    id: "Focus",
    label: "Focus",
    description: "Clear and disciplined entry.",
    emoji: "🧠",
    color: "cyan",
  },
  {
    id: "Confidence",
    label: "Confidence",
    description: "High conviction in the setup.",
    emoji: "🚀",
    color: "emerald",
  },
  {
    id: "Fear",
    label: "Fear",
    description: "Emotional hesitation before trade.",
    emoji: "😨",
    color: "violet",
  },
  {
    id: "Patience",
    label: "Patience",
    description: "Waiting for the right levels.",
    emoji: "⏳",
    color: "sky",
  },
  {
    id: "Alert",
    label: "Alert",
    description: "Watching price action closely.",
    emoji: "⚠️",
    color: "amber",
  },
  {
    id: "Calm",
    label: "Calm",
    description: "Balanced and process-driven.",
    emoji: "🧘",
    color: "purple",
  },
  {
    id: "Greedy",
    label: "Greedy",
    description: "Chasing price beyond rules.",
    emoji: "💰",
    color: "rose",
  },
  {
    id: "Adapt",
    label: "Adapt",
    description: "Ready to adjust the plan.",
    emoji: "🔄",
    color: "sky",
  },
];

const quickAssets = [
  "BTC/USDT",
  "ETH/USDT",
  "SOL/USDT",
  "TSLA",
  "NVDA",
  "AAPL",
  "EUR/USD",
  "SPY",
];

export default function TradeForm({ onSaveTrade }) {
  const [date, setDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [instrument, setInstrument] = useState("");
  const [type, setType] = useState("Buy/Long");
  const [entryPrice, setEntryPrice] = useState("");
  const [exitPrice, setExitPrice] = useState("");
  const [profit, setProfit] = useState("");
  const [profitPercent, setProfitPercent] = useState("");
  const [selectedStates, setSelectedStates] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [outcome, setOutcome] = useState("Win");
  const [notes, setNotes] = useState("");
  const [selectedFormImage, setSelectedFormImage] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const entry = parseFloat(entryPrice);
    const exit = parseFloat(exitPrice);

    if (!isNaN(entry) && !isNaN(exit)) {
      const calculatedProfit =
        type === "Buy/Long" ? exit - entry : entry - exit;
      const calculatedPct = entry !== 0 ? (calculatedProfit / entry) * 100 : 0;
      setProfit(calculatedProfit.toFixed(2));
      setProfitPercent(calculatedPct.toFixed(2));

      if (calculatedProfit > 0) {
        setOutcome("Win");
      } else if (calculatedProfit < 0) {
        setOutcome("Loss");
      } else {
        setOutcome("Break-even");
      }
    }
  }, [entryPrice, exitPrice, type]);

  const toggleMentalState = (stateLabel) => {
    setSelectedStates((prev) => {
      if (prev.includes(stateLabel)) {
        return prev.filter((s) => s !== stateLabel);
      }
      if (prev.length >= 5) {
        return [...prev.slice(1), stateLabel];
      }
      return [...prev, stateLabel];
    });
  };

  const processFiles = (files) => {
    const remainingSlots = 5 - imageFiles.length;
    if (remainingSlots <= 0) {
      setErrorMsg("You can upload a maximum of 5 mental state/chart files.");
      return;
    }

    const filesToLoad = Array.from(files).slice(0, remainingSlots);
    const validMedia = filesToLoad.filter(
      (file) =>
        file.type.startsWith("image/") || file.type.startsWith("video/"),
    );

    if (validMedia.length !== filesToLoad.length) {
      setErrorMsg("Only image and video files are supported.");
      return;
    }

    const newUploads = validMedia.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setImageFiles((prev) => [...prev, ...newUploads].slice(0, 5));
    setErrorMsg(null);
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length) {
      processFiles(e.target.files);
    }
  };

  const removeImage = (index) => {
    setImageFiles((prev) => {
      const removed = prev[index];
      if (removed?.preview) {
        URL.revokeObjectURL(removed.preview);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const resetForm = () => {
    setDate(new Date().toISOString().split("T")[0]);
    setInstrument("");
    setType("Buy/Long");
    setEntryPrice("");
    setExitPrice("");
    setProfit("");
    setProfitPercent("");
    setSelectedStates([]);
    imageFiles.forEach((item) => {
      if (item.preview) {
        URL.revokeObjectURL(item.preview);
      }
    });
    setImageFiles([]);
    setOutcome("Win");
    setNotes("");
    setErrorMsg(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!instrument.trim()) {
      setErrorMsg("Please provide an instrument name.");
      return;
    }
    if (!entryPrice || isNaN(parseFloat(entryPrice))) {
      setErrorMsg("Please enter a valid entry price.");
      return;
    }
    if (!exitPrice || isNaN(parseFloat(exitPrice))) {
      setErrorMsg("Please enter a valid exit price.");
      return;
    }

    const entry = parseFloat(entryPrice);
    const exit = parseFloat(exitPrice);
    const calculatedProfit = type === "Buy/Long" ? exit - entry : entry - exit;
    const calculatedPct = entry !== 0 ? (calculatedProfit / entry) * 100 : 0;
    const computedOutcome =
      calculatedProfit > 0
        ? "Win"
        : calculatedProfit < 0
          ? "Loss"
          : "Break-even";

    const formData = new FormData();
    formData.append("tradeDate", date);
    formData.append("instrument", instrument.trim());
    formData.append("type", type);
    formData.append("entryPrice", entry);
    formData.append("exitPrice", exit);
    formData.append("pnl", parseFloat(calculatedProfit.toFixed(2)));
    formData.append("pnlPercentage", parseFloat(calculatedPct.toFixed(2)));
    formData.append("outcome", computedOutcome);
    formData.append("notes", notes.trim());
    formData.append("mentalStates", JSON.stringify(selectedStates));

    imageFiles.forEach((media) => {
      formData.append("mentalStateImages", media.file);
    });

    try {
      const response = await fetch("http://localhost:5000/api/trades/submit", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Unable to submit trade.");
      }

      const savedTrade = await response.json();
      if (typeof onSaveTrade === "function") {
        onSaveTrade(savedTrade);
      }

      setSuccessMsg(`Successfully logged ${instrument.toUpperCase()} trade!`);
      resetForm();
      setTimeout(() => setSuccessMsg(null), 5000);
    } catch (error) {
      setErrorMsg(
        error.message || "An error occurred while submitting the trade.",
      );
    }
  };

  return (
    <div className="trade-form-panel" id="trade-logger-form-container">
      <div className="card-accent" />
      <div className="card-glow" />

      <div className="trade-form-header">
        <div>
          <div className="trade-form-title">Log Entry</div>
          <div className="trade-form-subtitle">
            TradeLog / Advanced Journaling
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="alert-banner alert-success" id="success-banner">
          <span className="alert-icon" aria-hidden="true">
            ✔️
          </span>
          <div className="alert-copy">
            <div className="alert-label">Entry Logged</div>
            <div className="alert-text">{successMsg}</div>
          </div>
          <button
            onClick={() => setSuccessMsg(null)}
            className="icon-button"
            type="button"
          >
            <span className="icon-close" aria-hidden="true">
              ×
            </span>
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="alert-banner alert-error" id="error-banner">
          <span className="alert-icon" aria-hidden="true">
            ℹ️
          </span>
          <div className="alert-copy">
            <div className="alert-label">Validation Error</div>
            <div className="alert-text">{errorMsg}</div>
          </div>
          <button
            onClick={() => setErrorMsg(null)}
            className="icon-button"
            type="button"
          >
            <span className="icon-close" aria-hidden="true">
              ×
            </span>
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="trade-form-grid"
        id="trade-log-form"
      >
        <div className="split-2">
          <div className="input-group">
            <label htmlFor="trade-instrument">Instrument Name</label>
            <div className="input-with-icon">
              <span className="input-icon" aria-hidden="true">
                🏷️
              </span>
              <input
                type="text"
                id="trade-instrument"
                placeholder="e.g. BTC/USDT, TSLA"
                value={instrument}
                onChange={(e) => setInstrument(e.target.value)}
                className="glass-input"
              />
            </div>
            <div className="quick-assets">
              {quickAssets.map((asset) => (
                <button
                  type="button"
                  key={asset}
                  onClick={() => setInstrument(asset)}
                  className={`quick-pill ${instrument.toUpperCase() === asset ? "active" : ""}`}
                >
                  {asset}
                </button>
              ))}
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="trade-date">Trade Date</label>
            <div className="input-with-icon">
              <span className="input-icon" aria-hidden="true">
                📅
              </span>
              <input
                type="date"
                id="trade-date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="glass-input"
              />
            </div>
          </div>
        </div>

        <div className="split-2">
          <div className="input-group">
            <label>Trade Type</label>
            <div className="button-grid">
              <button
                type="button"
                onClick={() => setType("Buy/Long")}
                className={`pill-button ${type === "Buy/Long" ? "selected long" : ""}`}
              >
                LONG
              </button>
              <button
                type="button"
                onClick={() => setType("Sell/Short")}
                className={`pill-button ${type === "Sell/Short" ? "selected short" : ""}`}
              >
                SHORT
              </button>
            </div>
          </div>

          <div className="input-group">
            <label>Trade Outcome</label>
            <div className="button-grid outcome-grid">
              {["Win", "Loss", "Break-even"].map((oc) => (
                <button
                  type="button"
                  key={oc}
                  onClick={() => setOutcome(oc)}
                  className={`pill-button ${outcome === oc ? "selected outcome" : ""}`}
                >
                  {oc.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="split-4">
          <div className="input-group">
            <label htmlFor="entry-price">Entry Price</label>
            <div className="input-with-icon">
              <span className="input-icon" aria-hidden="true">
                $
              </span>
              <input
                type="number"
                id="entry-price"
                step="any"
                placeholder="0.00"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="glass-input"
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="exit-price">Exit Price</label>
            <div className="input-with-icon">
              <span className="input-icon" aria-hidden="true">
                $
              </span>
              <input
                type="number"
                id="exit-price"
                step="any"
                placeholder="0.00"
                value={exitPrice}
                onChange={(e) => setExitPrice(e.target.value)}
                className="glass-input"
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="profit-val">P&L ($)</label>
            <div className="input-with-icon">
              <span className="input-icon" aria-hidden="true">
                $
              </span>
              <input
                type="number"
                id="profit-val"
                step="any"
                placeholder="0.00"
                value={profit}
                onChange={(e) => setProfit(e.target.value)}
                className={`glass-input ${parseFloat(profit) > 0 ? "profit-win" : parseFloat(profit) < 0 ? "profit-loss" : ""}`}
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="profit-pct">Return (%)</label>
            <div className="input-with-icon">
              <span className="input-icon" aria-hidden="true">
                %
              </span>
              <input
                type="number"
                id="profit-pct"
                step="any"
                placeholder="0.00"
                value={profitPercent}
                onChange={(e) => setProfitPercent(e.target.value)}
                className={`glass-input ${parseFloat(profitPercent) > 0 ? "profit-win" : parseFloat(profitPercent) < 0 ? "profit-loss" : ""}`}
              />
            </div>
          </div>
        </div>

        <div className="input-group">
          <div className="flex-between">
            <label>Mental State at Entry (Select up to 5)</label>
            <span className="small-counter">
              {selectedStates.length} / 5 Selected
            </span>
          </div>

          <div className="mental-state-grid">
            {PRESET_MENTAL_STATES.map((state) => {
              const isSelected = selectedStates.includes(state.label);
              return (
                <button
                  type="button"
                  key={state.id}
                  onClick={() => toggleMentalState(state.label)}
                  title={state.description}
                  className={`mental-state-pill ${isSelected ? "selected" : ""} ${state.color}`}
                >
                  <span className="emoji">{state.emoji}</span>
                  <span>{state.id}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="input-group">
          <label>Trade Screenshots / Chart Proof (Up to 5)</label>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleFileDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`upload-dropzone ${isDragging ? "dragging" : ""}`}
          >
            <input
              type="file"
              ref={fileInputRef}
              multiple
              accept="image/*,video/*"
              onChange={handleFileSelect}
              className="hidden-input"
            />
            <span className="upload-icon" aria-hidden="true">
              ☁️
            </span>
            <p>
              Drag & drop screenshots/videos, or{" "}
              <span className="link-text">browse files</span>
            </p>
            <p className="upload-hint">
              Supports PNG, JPG, WEBP, MP4 (Max 5 files)
            </p>
          </div>

          {imageFiles.length > 0 && (
            <div className="thumbnail-grid" id="uploaded-thumbnails-grid">
              {imageFiles.map((item, index) => {
                const preview = item.preview;
                const isVideo = item.file.type.startsWith("video/");
                return (
                  <div
                    key={index}
                    onClick={() =>
                      setSelectedFormImage({ preview, type: item.file.type })
                    }
                    className="thumb-card"
                  >
                    {isVideo ? (
                      <video src={preview} controls />
                    ) : (
                      <img
                        src={preview}
                        alt={`Mental state upload ${index + 1}`}
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeImage(index);
                      }}
                      className="thumb-remove"
                    >
                      <span className="thumb-remove-icon" aria-hidden="true">
                        ×
                      </span>
                    </button>
                    <div className="thumb-badge">#{index + 1}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="input-group">
          <label htmlFor="trade-notes">Trade Notes & Reflections</label>
          <textarea
            id="trade-notes"
            rows={4}
            placeholder="Why did you take this trade? Did you follow your rules? What lessons can you learn?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="glass-input textarea-input"
          />
        </div>

        <div className="button-row">
          <button
            type="button"
            onClick={resetForm}
            className="button-secondary"
          >
            Reset Form
          </button>
          <button type="submit" className="button-primary">
            Complete Log Entry
          </button>
        </div>
      </form>

      <div className="form-footnote">
        By submitting, you agree to our{" "}
        <a href="#" className="link-text">
          Standard Terms of Logging
        </a>
      </div>

      {selectedFormImage && (
        <div
          className="lightbox-backdrop"
          onClick={() => setSelectedFormImage(null)}
        >
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setSelectedFormImage(null)}
            aria-label="Close enlarged media"
          >
            ×
          </button>
          {selectedFormImage.type.startsWith("video/") ? (
            <video
              src={selectedFormImage.preview}
              controls
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <img
              src={selectedFormImage.preview}
              alt="Expanded uploaded screenshot view"
              onClick={(e) => e.stopPropagation()}
            />
          )}
        </div>
      )}
    </div>
  );
}
