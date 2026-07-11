const mongoose = require("mongoose");

const tradeSchema = new mongoose.Schema(
  {
    instrument: { type: String, required: true, trim: true },
    entryPrice: { type: Number, required: true },
    exitPrice: { type: Number, required: true },
    // quantity: { type: Number, required: true },
    type: {
      type: String,
      required: true,
      enum: ["Long", "Short"],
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
