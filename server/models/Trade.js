const mongoose = require("mongoose");

const tradeSchema = new mongoose.Schema(
  {
    market: {
      type: String,
      enum: ["Indian Market", "Forex", "Commodity", "Crypto"],
      default: "Indian Market",
    },
    tradingType: {
      type: String,
      enum: ["Investment", "Intraday", "Futures & Options", "Futures"],
      default: "Intraday",
    },
    instrument: { type: String, required: true, trim: true },
    entryPrice: { type: Number, required: true },
    exitPrice: { type: Number, required: true },
    lots: { type: Number, default: 1 },
    lotSize: { type: Number, default: 65 },
    totalUnits: { type: Number, default: 65 },
    quantity: { type: Number, default: 65 },
    leverage: { type: Number, default: 1 },
    marginUsed: { type: Number, default: 0 },
    optionType: {
      type: String,
      enum: ["CE / Call", "PE / Put", "N/A"],
      default: "N/A",
    },
    strikePrice: { type: Number },
    currency: {
      type: String,
      enum: ["INR", "USD"],
      default: "INR",
    },
    type: {
      type: String,
      required: true,
      default: "Long",
    },
    outcome: {
      type: String,
      required: true,
      enum: ["Win", "Loss", "Break-even"],
      default: "Win",
    },
    notes: { type: String, trim: true },
    tradeDate: { type: Date, required: true, default: Date.now },
    pnl: { type: Number, required: true },
    pnlPercentage: { type: Number, required: true },
    mentalStates: [{ type: String, trim: true }],
    mentalStateImages: [{ type: String, trim: true }],
  },
  {
    timestamps: true,
  },
);

const Trade = mongoose.model("Trade", tradeSchema);
module.exports = Trade;
