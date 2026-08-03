import React, { useEffect, useRef, useState } from "react";
import {
  PRESET_MENTAL_STATES,
  MARKET_CATEGORIES,
  TRADING_TYPES,
} from "../types";

const QUICK_ASSETS_BY_MARKET = {
  "Indian Market": [
    "NIFTY 50",
    "BANKNIFTY",
    "RELIANCE",
    "TCS",
    "INFY",
    "TATAMOTORS",
    "HDFCBANK",
    "SENSEX",
  ],
  Forex: ["EUR/USD", "GBP/USD", "USD/JPY", "USD/INR", "AUD/USD", "USD/CAD"],
  Commodity: ["GOLD", "SILVER", "CRUDEOIL", "NATURALGAS", "COPPER"],
  Crypto: [
    "BTC/USDT",
    "ETH/USDT",
    "SOL/USDT",
    "XRP/USDT",
    "BNB/USDT",
    "DOGE/USDT",
  ],
};

export default function TradeForm({
  onSaveTrade,
  initialTrade,
  onUpdateTrade,
}) {
  const [date, setDate] = useState(() =>
    initialTrade && initialTrade.tradeDate
      ? typeof initialTrade.tradeDate === "string"
        ? initialTrade.tradeDate.split("T")[0]
        : new Date(initialTrade.tradeDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
  );
  const [market, setMarket] = useState("Indian Market");
  const [tradingType, setTradingType] = useState("Intraday");
  const [currency, setCurrency] = useState("INR");
  const [instrument, setInstrument] = useState("");
  const [type, setType] = useState("Buy/Long");
  const [lots, setLots] = useState("1");
  const [lotSize, setLotSize] = useState("65");
  const [quantity, setQuantity] = useState("1");
  const [leverage, setLeverage] = useState("1");
  const [capital, setCapital] = useState("");
  const [optionType, setOptionType] = useState("N/A");
  const [strikePrice, setStrikePrice] = useState("");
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
  const API_BASE =
    import.meta.env.VITE_API_BASE ||
    (import.meta.env.DEV ? "http://localhost:3000" : "");
  const [existingImages, setExistingImages] = useState([]);

  // Update default currency & leverage when market changes
  const handleMarketChange = (newMarket) => {
    setMarket(newMarket);
    if (newMarket === "Indian Market") {
      setCurrency("INR");
      setLeverage("1");
    } else if (newMarket === "Forex") {
      setCurrency("USD");
      setLeverage("100");
    } else if (newMarket === "Crypto") {
      setCurrency("USD");
      setLeverage("10");
    } else {
      setCurrency("USD");
      setLeverage("1");
    }
    setInstrument("");
  };

  // Helper when selecting instrument to apply default lot size presets
  const handleInstrumentSelect = (sym) => {
    setInstrument(sym);
    const upper = sym.toUpperCase();
    if (upper.includes("BANKNIFTY")) {
      setLotSize("15");
    } else if (upper.includes("FINNIFTY")) {
      setLotSize("25");
    } else if (upper.includes("SENSEX")) {
      setLotSize("10");
    } else if (upper.includes("NIFTY")) {
      setLotSize("65");
    }
  };

  // Automatically update Option Type & default Leverage state when trading type changes
  useEffect(() => {
    // populate from initialTrade when provided
    if (initialTrade) {
      setDate(
        initialTrade.tradeDate
          ? typeof initialTrade.tradeDate === "string"
            ? initialTrade.tradeDate.split("T")[0]
            : new Date(initialTrade.tradeDate).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0],
      );
      setMarket(initialTrade.market || "Indian Market");
      setTradingType(initialTrade.tradingType || "Intraday");
      setCurrency(
        initialTrade.currency ||
          (initialTrade.market === "Indian Market" ? "INR" : "USD"),
      );
      setInstrument(initialTrade.instrument || "");
      setType(initialTrade.type || "Buy/Long");
      setLots(initialTrade.lots || String(initialTrade.lots || 1));
      setLotSize(initialTrade.lotSize || String(initialTrade.lotSize || 65));
      setQuantity(initialTrade.quantity || String(initialTrade.quantity || 1));
      setLeverage(initialTrade.leverage || String(initialTrade.leverage || 1));
      setOptionType(initialTrade.optionType || "N/A");
      setStrikePrice(initialTrade.strikePrice || "");
      setEntryPrice(initialTrade.entryPrice ?? "");
      setExitPrice(initialTrade.exitPrice ?? "");
      setProfit(initialTrade.pnl ?? initialTrade.profit ?? "");
      setProfitPercent(
        initialTrade.pnlPercentage ?? initialTrade.profitPercent ?? "",
      );
      setSelectedStates(
        Array.isArray(initialTrade.mentalStates)
          ? initialTrade.mentalStates
          : [],
      );
      setOutcome(initialTrade.outcome || "Win");
      setNotes(initialTrade.notes || "");
      // Pre-fill existing uploaded images (do not convert to File objects)
      const imgs = Array.isArray(initialTrade.mentalStateImages)
        ? initialTrade.mentalStateImages.map((img) => {
            const src =
              img && (img.startsWith("http://") || img.startsWith("https://"))
                ? img
                : `${API_BASE}${img.startsWith("/") ? "" : "/"}${img}`;
            return { src, value: img };
          })
        : [];
      setExistingImages(imgs.slice(0, 5));
    }

    if (tradingType === "Futures & Options" && optionType === "N/A") {
      setOptionType("CE / Call");
    } else if (tradingType !== "Futures & Options") {
      setOptionType("N/A");
      setStrikePrice("");
    }

    if (
      tradingType === "Intraday" &&
      market === "Indian Market" &&
      leverage === "1"
    ) {
      setLeverage("5");
    }
  }, [tradingType, market]);

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Keep total quantity synced to lots * lotSize when tradingType is Futures & Options
  useEffect(() => {
    if (tradingType === "Futures & Options") {
      const numLots = parseFloat(lots) || 1;
      const szLot = parseFloat(lotSize) || 65;
      setQuantity((numLots * szLot).toString());
    }
  }, [lots, lotSize, tradingType]);

  // Recalculate Profit & Return % based on leverage, cost per unit, and total units
  useEffect(() => {
    const entry = parseFloat(entryPrice);
    const exit = parseFloat(exitPrice);
    const isFO = tradingType === "Futures & Options";
    const baseUnits = isFO
      ? (parseFloat(lots) || 1) * (parseFloat(lotSize) || 65)
      : parseFloat(quantity) || 1;
    const lev = parseFloat(leverage) || 1;
    const effectiveUnits = baseUnits * lev;

    if (!isNaN(entry) && !isNaN(exit)) {
      const priceDiff = type === "Buy/Long" ? exit - entry : entry - exit;
      const calculatedProfit = priceDiff * effectiveUnits;
      const positionValue = entry * effectiveUnits;
      const requiredMargin = lev > 0 ? positionValue / lev : positionValue;

      const calculatedPct =
        requiredMargin > 0
          ? (calculatedProfit / requiredMargin) * 100
          : entry !== 0
            ? (priceDiff / entry) * 100
            : 0;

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
  }, [
    entryPrice,
    exitPrice,
    lots,
    lotSize,
    quantity,
    type,
    tradingType,
    market,
    leverage,
  ]);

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
    setMarket("Indian Market");
    setTradingType("Intraday");
    setCurrency("INR");
    setInstrument("");
    setType("Buy/Long");
    setLots("1");
    setLotSize("65");
    setQuantity("1");
    setLeverage("1");
    setOptionType("N/A");
    setStrikePrice("");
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
    const isFO = tradingType === "Futures & Options";
    const numLots = parseFloat(lots) || 1;
    const szLot = parseFloat(lotSize) || 65;
    const qtyVal = parseFloat(quantity) || 1;
    const lev = parseFloat(leverage) || 1;
    const baseUnits = isFO ? numLots * szLot : qtyVal;
    const effectiveUnits = baseUnits * lev;
    const positionVal = entry * effectiveUnits;
    const marginUsed = lev > 0 ? positionVal / lev : positionVal;

    const priceDiff = type === "Buy/Long" ? exit - entry : entry - exit;
    const calculatedProfit = priceDiff * effectiveUnits;
    const calculatedPct =
      marginUsed > 0
        ? (calculatedProfit / marginUsed) * 100
        : entry !== 0
          ? (priceDiff / entry) * 100
          : 0;
    const computedOutcome =
      calculatedProfit > 0
        ? "Win"
        : calculatedProfit < 0
          ? "Loss"
          : "Break-even";

    const formData = new FormData();
    formData.append("tradeDate", date);
    formData.append("market", market);
    formData.append("tradingType", tradingType);
    formData.append("currency", currency);
    formData.append("instrument", instrument.trim());
    formData.append("type", type);
    formData.append("lots", isFO ? numLots : 1);
    formData.append("lotSize", isFO ? szLot : qtyVal);
    formData.append("totalUnits", effectiveUnits);
    formData.append("quantity", effectiveUnits);
    formData.append("leverage", lev);
    formData.append("marginUsed", parseFloat(marginUsed.toFixed(2)));
    formData.append("optionType", isFO ? optionType : "N/A");
    if (isFO && strikePrice) {
      formData.append("strikePrice", parseFloat(strikePrice));
    }
    formData.append("entryPrice", entry);
    formData.append("exitPrice", exit);
    formData.append("pnl", parseFloat(calculatedProfit.toFixed(2)));
    formData.append("pnlPercentage", parseFloat(calculatedPct.toFixed(2)));
    formData.append("outcome", computedOutcome);
    formData.append("notes", notes.trim());
    formData.append("mentalStates", JSON.stringify(selectedStates));

    // When editing, include the list of existing image paths the user chose to keep
    if (initialTrade) {
      const keep = existingImages.map((i) => i.value);
      formData.append("mentalStateImages", JSON.stringify(keep));
    }

    imageFiles.forEach((media) => {
      formData.append("mentalStateImages", media.file);
    });

    try {
      // If initialTrade present, perform update via PUT
      if (initialTrade) {
        const id = initialTrade.id || initialTrade._id;
        const resp = await fetch(`${API_BASE}/api/trades/${id}`, {
          method: "PUT",
          body: formData,
        });
        if (!resp.ok) {
          const err = await resp.json().catch(() => ({}));
          throw new Error(err.error || "Unable to update trade.");
        }
        const updated = await resp.json();
        if (typeof onUpdateTrade === "function") onUpdateTrade(updated);
        setSuccessMsg(`Successfully updated ${instrument.toUpperCase()}!`);
        setTimeout(() => setSuccessMsg(null), 4000);
        return;
      }

      const response = await fetch(`${API_BASE}/api/trades/submit`, {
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

  const currSymbol = currency === "INR" ? "₹" : "$";
  const currentQuickAssets = QUICK_ASSETS_BY_MARKET[market] || [];

  return (
    <div className="trade-form-panel" id="trade-logger-form-container">
      <div className="card-accent" />
      <div className="card-glow" />

      <div className="trade-form-header">
        <div>
          <div className="trade-form-title">Log Trade Entry</div>
          <div className="trade-form-subtitle">
            TradeLog / Global & Indian Market Journaling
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
        {/* Market Category Selector */}
        <div className="input-group">
          <label className="section-label">1. Market Category</label>
          <div className="category-button-grid">
            {MARKET_CATEGORIES.map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => handleMarketChange(cat.id)}
                className={`category-card-pill ${market === cat.id ? "active" : ""}`}
              >
                <span className="cat-icon">{cat.icon}</span>
                <span className="cat-label">{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Trading Type Selector */}
        <div className="input-group">
          <label className="section-label">2. Trading Type</label>
          <div className="trading-type-grid">
            {TRADING_TYPES.map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setTradingType(t.id)}
                className={`type-card-pill ${tradingType === t.id ? "active" : ""}`}
              >
                <div className="type-title">{t.label}</div>
                <div className="type-desc">{t.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Instrument Name, Date, Currency & Direction */}
        <div className="split-2">
          <div className="input-group">
            <label htmlFor="trade-instrument">Instrument Symbol / Asset</label>
            <div className="input-with-icon">
              <span className="input-icon" aria-hidden="true">
                🏷️
              </span>
              <input
                type="text"
                id="trade-instrument"
                placeholder={
                  market === "Indian Market"
                    ? "e.g. NIFTY 50, RELIANCE, BANKNIFTY"
                    : market === "Forex"
                      ? "e.g. EUR/USD, GBP/USD"
                      : market === "Commodity"
                        ? "e.g. GOLD, CRUDEOIL"
                        : "e.g. BTC/USDT, ETH/USDT"
                }
                value={instrument}
                onChange={(e) => setInstrument(e.target.value)}
                className="glass-input"
              />
            </div>
            <div className="quick-assets">
              {currentQuickAssets.map((asset) => (
                <button
                  type="button"
                  key={asset}
                  onClick={() => handleInstrumentSelect(asset)}
                  className={`quick-pill ${instrument.toUpperCase() === asset.toUpperCase() ? "active" : ""}`}
                >
                  {asset}
                </button>
              ))}
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="trade-date">Trade Date & Currency</label>
            <div className="split-2 gap-tight">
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

              <div className="currency-selector-pills">
                <button
                  type="button"
                  onClick={() => setCurrency("INR")}
                  className={`curr-pill ${currency === "INR" ? "active" : ""}`}
                >
                  ₹ INR
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency("USD")}
                  className={`curr-pill ${currency === "USD" ? "active" : ""}`}
                >
                  $ USD
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Position Sizing Section */}
        {tradingType === "Futures & Options" ? (
          <div className="input-group position-sizing-box">
            <label className="section-label">
              3. Position Sizing & Lot Config (F&O)
            </label>
            <div className="split-3 gap-tight">
              <div className="input-group">
                <label>Direction</label>
                <div className="button-grid">
                  <button
                    type="button"
                    onClick={() => setType("Buy/Long")}
                    className={`pill-button ${type === "Buy/Long" ? "selected long" : ""}`}
                  >
                    BUY / LONG
                  </button>
                  <button
                    type="button"
                    onClick={() => setType("Sell/Short")}
                    className={`pill-button ${type === "Sell/Short" ? "selected short" : ""}`}
                  >
                    SELL / SHORT
                  </button>
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="trade-lots">Number of Lots</label>
                <div className="input-with-icon">
                  <span className="input-icon" aria-hidden="true">
                    📊
                  </span>
                  <input
                    type="number"
                    id="trade-lots"
                    step="any"
                    min="1"
                    placeholder="e.g. 1"
                    value={lots}
                    onChange={(e) => setLots(e.target.value)}
                    className="glass-input"
                  />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="trade-lot-size">Lot Size (Units / Lot)</label>
                <div className="input-with-icon">
                  <span className="input-icon" aria-hidden="true">
                    📦
                  </span>
                  <input
                    type="number"
                    id="trade-lot-size"
                    step="any"
                    min="1"
                    placeholder="Default 65"
                    value={lotSize}
                    onChange={(e) => setLotSize(e.target.value)}
                    className="glass-input"
                  />
                </div>
              </div>
            </div>

            <div className="lot-size-helper-bar">
              <div className="preset-lots">
                <span className="helper-label">Presets:</span>
                <button
                  type="button"
                  onClick={() => setLotSize("65")}
                  className={`quick-pill ${lotSize === "65" ? "active" : ""}`}
                >
                  65 (NIFTY)
                </button>
                <button
                  type="button"
                  onClick={() => setLotSize("15")}
                  className={`quick-pill ${lotSize === "15" ? "active" : ""}`}
                >
                  15 (BANKNIFTY)
                </button>
                <button
                  type="button"
                  onClick={() => setLotSize("25")}
                  className={`quick-pill ${lotSize === "25" ? "active" : ""}`}
                >
                  25 (FINNIFTY)
                </button>
                <button
                  type="button"
                  onClick={() => setLotSize("10")}
                  className={`quick-pill ${lotSize === "10" ? "active" : ""}`}
                >
                  10 (SENSEX)
                </button>
              </div>

              <div className="total-units-badge">
                Total Units: <strong>{lots || 1} Lot</strong> ×{" "}
                <strong>{lotSize || 65} Units</strong> ={" "}
                <mark>
                  {(parseFloat(lots) || 1) * (parseFloat(lotSize) || 65)} Units
                </mark>
              </div>
            </div>
          </div>
        ) : (
          <div className="input-group position-sizing-box">
            <label className="section-label">3. Position Sizing & Units</label>
            <div className="split-2">
              <div className="input-group">
                <label>Direction</label>
                <div className="button-grid">
                  <button
                    type="button"
                    onClick={() => setType("Buy/Long")}
                    className={`pill-button ${type === "Buy/Long" ? "selected long" : ""}`}
                  >
                    BUY / LONG
                  </button>
                  <button
                    type="button"
                    onClick={() => setType("Sell/Short")}
                    className={`pill-button ${type === "Sell/Short" ? "selected short" : ""}`}
                  >
                    SELL / SHORT
                  </button>
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="trade-quantity">
                  Units of Shares / Quantity
                </label>
                <div className="input-with-icon">
                  <span className="input-icon" aria-hidden="true">
                    🔢
                  </span>
                  <input
                    type="number"
                    id="trade-quantity"
                    step="any"
                    min="0.0001"
                    placeholder={
                      market === "Forex"
                        ? "e.g. 100000 (1 Std Lot) or 100 oz Gold"
                        : market === "Crypto"
                          ? "e.g. 0.5 BTC"
                          : "e.g. 100 shares"
                    }
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="glass-input"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Option Details ONLY if Futures & Options */}
        {tradingType === "Futures & Options" && (
          <div className="split-2 fo-spec-box">
            <div className="input-group">
              <label>Option Type</label>
              <div className="button-grid">
                <button
                  type="button"
                  onClick={() => setOptionType("CE / Call")}
                  className={`pill-button ${optionType === "CE / Call" ? "selected long" : ""}`}
                >
                  CE / CALL
                </button>
                <button
                  type="button"
                  onClick={() => setOptionType("PE / Put")}
                  className={`pill-button ${optionType === "PE / Put" ? "selected short" : ""}`}
                >
                  PE / PUT
                </button>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="strike-price">Strike Price</label>
              <div className="input-with-icon">
                <span className="input-icon" aria-hidden="true">
                  🎯
                </span>
                <input
                  type="number"
                  id="strike-price"
                  step="any"
                  placeholder="e.g. 24600, 52000"
                  value={strikePrice}
                  onChange={(e) => setStrikePrice(e.target.value)}
                  className="glass-input"
                />
              </div>
            </div>
          </div>
        )}

        {/* Leverage & Margin Section */}
        <div className="input-group leverage-box">
          <label className="section-label">
            ⚡ Leverage & Margin Config ({market} - {tradingType})
          </label>
          <div className="split-2">
            <div className="input-group">
              <label htmlFor="leverage-ratio">Leverage Ratio</label>
              <div className="input-with-icon">
                <span className="input-icon" aria-hidden="true">
                  ⚡
                </span>
                <input
                  type="number"
                  id="leverage-ratio"
                  step="any"
                  min="1"
                  max="1000"
                  placeholder="e.g. 5"
                  value={leverage}
                  onChange={(e) => setLeverage(e.target.value)}
                  className="glass-input"
                />
              </div>
            </div>

            <div className="input-group">
              <label>Leverage Presets</label>
              <div className="preset-lots">
                {market === "Indian Market" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setLeverage("1")}
                      className={`quick-pill ${leverage === "1" ? "active" : ""}`}
                    >
                      1x (CNC/Delivery)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("2")}
                      className={`quick-pill ${leverage === "2" ? "active" : ""}`}
                    >
                      2x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("3")}
                      className={`quick-pill ${leverage === "3" ? "active" : ""}`}
                    >
                      3x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("4")}
                      className={`quick-pill ${leverage === "4" ? "active" : ""}`}
                    >
                      4x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("5")}
                      className={`quick-pill ${leverage === "5" ? "active" : ""}`}
                    >
                      5x (MIS Intraday)
                    </button>
                  </>
                ) : market === "Forex" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setLeverage("1")}
                      className={`quick-pill ${leverage === "1" ? "active" : ""}`}
                    >
                      1x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("20")}
                      className={`quick-pill ${leverage === "20" ? "active" : ""}`}
                    >
                      20x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("50")}
                      className={`quick-pill ${leverage === "50" ? "active" : ""}`}
                    >
                      50x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("100")}
                      className={`quick-pill ${leverage === "100" ? "active" : ""}`}
                    >
                      100x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("200")}
                      className={`quick-pill ${leverage === "200" ? "active" : ""}`}
                    >
                      200x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("500")}
                      className={`quick-pill ${leverage === "500" ? "active" : ""}`}
                    >
                      500x
                    </button>
                  </>
                ) : market === "Crypto" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setLeverage("1")}
                      className={`quick-pill ${leverage === "1" ? "active" : ""}`}
                    >
                      1x (Spot)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("2")}
                      className={`quick-pill ${leverage === "2" ? "active" : ""}`}
                    >
                      2x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("5")}
                      className={`quick-pill ${leverage === "5" ? "active" : ""}`}
                    >
                      5x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("10")}
                      className={`quick-pill ${leverage === "10" ? "active" : ""}`}
                    >
                      10x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("20")}
                      className={`quick-pill ${leverage === "20" ? "active" : ""}`}
                    >
                      20x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("50")}
                      className={`quick-pill ${leverage === "50" ? "active" : ""}`}
                    >
                      50x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("100")}
                      className={`quick-pill ${leverage === "100" ? "active" : ""}`}
                    >
                      100x
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setLeverage("1")}
                      className={`quick-pill ${leverage === "1" ? "active" : ""}`}
                    >
                      1x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("2")}
                      className={`quick-pill ${leverage === "2" ? "active" : ""}`}
                    >
                      2x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("3")}
                      className={`quick-pill ${leverage === "3" ? "active" : ""}`}
                    >
                      3x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("5")}
                      className={`quick-pill ${leverage === "5" ? "active" : ""}`}
                    >
                      5x
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeverage("10")}
                      className={`quick-pill ${leverage === "10" ? "active" : ""}`}
                    >
                      10x
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Capital Sizing Calculator */}
          <div
            className="capital-calc-bar"
            style={{
              marginTop: "14px",
              padding: "12px 16px",
              background: "rgba(56, 189, 248, 0.08)",
              borderRadius: "14px",
              border: "1px dashed rgba(56, 189, 248, 0.3)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "12px",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <label
                htmlFor="available-capital"
                style={{
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  color: "var(--text)",
                }}
              >
                💡 Capital / Margin Available ({currSymbol}):
              </label>
              <input
                type="number"
                id="available-capital"
                placeholder="e.g. 1000"
                value={capital}
                onChange={(e) => setCapital(e.target.value)}
                className="glass-input"
                style={{
                  width: "130px",
                  padding: "6px 12px",
                  fontSize: "0.85rem",
                }}
              />
            </div>
            {entryPrice &&
              parseFloat(entryPrice) > 0 &&
              capital &&
              parseFloat(capital) > 0 && (
                <div
                  style={{
                    fontSize: "0.82rem",
                    color: "#38bdf8",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <span>
                    {currSymbol}
                    {capital} Margin × {leverage || 1}x Leverage = {currSymbol}
                    {(
                      parseFloat(capital) * (parseFloat(leverage) || 1)
                    ).toLocaleString()}{" "}
                    Purchasing Power
                  </span>
                  <button
                    type="button"
                    className="quick-pill active"
                    style={{
                      padding: "4px 10px",
                      fontSize: "0.8rem",
                      cursor: "pointer",
                    }}
                    onClick={() => {
                      const calculatedBaseUnits = (
                        parseFloat(capital) / parseFloat(entryPrice)
                      ).toFixed(2);
                      setQuantity(calculatedBaseUnits);
                    }}
                  >
                    ⚡ Set Base Quantity to{" "}
                    {(parseFloat(capital) / parseFloat(entryPrice)).toFixed(2)}{" "}
                    Units
                  </button>
                </div>
              )}
          </div>

          {entryPrice && (
            <div className="leverage-info-bar">
              <span>
                Required Margin:{" "}
                <strong>
                  {currSymbol}
                  {(
                    (parseFloat(entryPrice) || 0) *
                    (tradingType === "Futures & Options"
                      ? (parseFloat(lots) || 1) * (parseFloat(lotSize) || 65)
                      : parseFloat(quantity) || 1)
                  ).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </strong>
              </span>
              <span>
                Position Value ({leverage || 1}x):{" "}
                <strong>
                  {currSymbol}
                  {(
                    (parseFloat(entryPrice) || 0) *
                    (tradingType === "Futures & Options"
                      ? (parseFloat(lots) || 1) * (parseFloat(lotSize) || 65)
                      : parseFloat(quantity) || 1) *
                    (parseFloat(leverage) || 1)
                  ).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </strong>
              </span>
              <span>
                Effective Traded Units:{" "}
                <strong>
                  {(tradingType === "Futures & Options"
                    ? (parseFloat(lots) || 1) * (parseFloat(lotSize) || 65)
                    : parseFloat(quantity) || 1) *
                    (parseFloat(leverage) || 1)}{" "}
                  Units
                </strong>
              </span>
              <span>
                Leveraged Return (ROI): <mark>{profitPercent || "0.00"}%</mark>
              </span>
            </div>
          )}
        </div>

        {/* Pricing & Calculated Profit/Loss */}
        <div className="input-group">
          <label className="section-label">4. Pricing & P&L Calculation</label>
          <div className="split-4">
            <div className="input-group">
              <label htmlFor="entry-price">
                Entry Price / Unit ({currSymbol})
              </label>
              <div className="input-with-icon">
                <span className="input-icon" aria-hidden="true">
                  {currSymbol}
                </span>
                <input
                  type="number"
                  id="entry-price"
                  step="any"
                  placeholder="Cost per unit e.g. 288.40"
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(e.target.value)}
                  className="glass-input"
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="exit-price">
                Exit Price / Unit ({currSymbol})
              </label>
              <div className="input-with-icon">
                <span className="input-icon" aria-hidden="true">
                  {currSymbol}
                </span>
                <input
                  type="number"
                  id="exit-price"
                  step="any"
                  placeholder="Cost per unit e.g. 320.00"
                  value={exitPrice}
                  onChange={(e) => setExitPrice(e.target.value)}
                  className="glass-input"
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="profit-val">Net P&L ({currSymbol})</label>
              <div className="input-with-icon">
                <span className="input-icon" aria-hidden="true">
                  {currSymbol}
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
              <label htmlFor="profit-pct">Return / ROI (%)</label>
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
          <div className="calc-formula-hint">
            💡 <strong>P&L Metric Formula:</strong> Total P&L = (Exit Price -
            Entry Price) × Base Units (
            {tradingType === "Futures & Options"
              ? `${parseFloat(lots) || 1} Lot × ${parseFloat(lotSize) || 65}`
              : parseFloat(quantity) || 1}
            ) × Leverage ({leverage || 1}x) ={" "}
            <strong>
              {(tradingType === "Futures & Options"
                ? (parseFloat(lots) || 1) * (parseFloat(lotSize) || 65)
                : parseFloat(quantity) || 1) * (parseFloat(leverage) || 1)}{" "}
              Effective Units
            </strong>
            {(parseFloat(leverage) || 1) > 1 && (
              <span>
                {" "}
                | ⚡ <strong>{leverage}x Leverage Effect:</strong> Profit is
                multiplied <strong>{leverage}x</strong> ({currSymbol}
                {profit}) because {currSymbol}
                {(
                  (parseFloat(entryPrice) || 0) *
                  (tradingType === "Futures & Options"
                    ? (parseFloat(lots) || 1) * (parseFloat(lotSize) || 65)
                    : parseFloat(quantity) || 1)
                ).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                margin controls {currSymbol}
                {(
                  (parseFloat(entryPrice) || 0) *
                  (tradingType === "Futures & Options"
                    ? (parseFloat(lots) || 1) * (parseFloat(lotSize) || 65)
                    : parseFloat(quantity) || 1) *
                  (parseFloat(leverage) || 1)
                ).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                position value ({profitPercent}% ROI)!
              </span>
            )}
          </div>
        </div>

        {/* Outcome Selector */}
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

        {/* Psychological State Selector */}
        <div className="input-group">
          <div className="flex-between">
            <label>Psychological State at Entry (Select up to 5)</label>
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

        {/* Chart Proof Upload */}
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

          {existingImages.length > 0 && (
            <div
              className="thumbnail-grid existing-thumbnails"
              id="existing-thumbnails-grid"
            >
              {existingImages.map((item, index) => (
                <div
                  key={`existing-${index}`}
                  onClick={() =>
                    setSelectedFormImage({ preview: item.src, type: "image" })
                  }
                  className="thumb-card existing"
                >
                  <img
                    src={item.src}
                    alt={`Existing uploaded ${index + 1}`}
                    referrerPolicy="no-referrer"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeExistingImage(index);
                    }}
                    className="thumb-remove"
                  >
                    <span className="thumb-remove-icon" aria-hidden="true">
                      ×
                    </span>
                  </button>
                  <div className="thumb-badge">#{index + 1}</div>
                </div>
              ))}
            </div>
          )}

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

        {/* Trade Notes */}
        <div className="input-group">
          <label htmlFor="trade-notes">Trade Rationale & Lessons</label>
          <textarea
            id="trade-notes"
            rows={4}
            placeholder="Why did you take this trade? Did you follow your risk management rules? What lessons can you learn?"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="glass-input textarea-input"
          />
        </div>

        {/* Form Actions */}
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
          Standard Terms of Journaling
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
