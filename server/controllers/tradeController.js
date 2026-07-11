const Trade = require("../models/Trade");

const createTrade = async (req, res) => {
  try {
    const mentalStates = Array.isArray(req.body.mentalStates)
      ? req.body.mentalStates
      : req.body.mentalStates
        ? JSON.parse(req.body.mentalStates)
        : [];

    const imagePaths = (req.files || []).map(
      (file) => `/uploads/${file.filename}`,
    );

    const tradeData = {
      instrument: req.body.instrument,
      entryPrice: parseFloat(req.body.entryPrice),
      exitPrice: parseFloat(req.body.exitPrice),
      type:
        req.body.type === "Sell/Short"
          ? "Short"
          : req.body.type === "Buy/Long"
            ? "Long"
            : req.body.type,
      outcome: req.body.outcome,
      notes: req.body.notes,
      tradeDate: req.body.tradeDate ? new Date(req.body.tradeDate) : undefined,
      pnl: parseFloat(req.body.pnl),
      pnlPercentage: parseFloat(req.body.pnlPercentage),
      mentalStates,
      mentalStateImages: imagePaths,
    };

    const trade = new Trade(tradeData);
    const savedTrade = await trade.save();
    res.status(201).json(savedTrade);
  } catch (error) {
    console.error("Error creating trade:", error);
    res.status(400).json({ error: error.message });
  }
};

const getTrades = async (req, res) => {
  try {
    const trades = await Trade.find().sort({ tradeDate: -1 });
    res.status(200).json(trades);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getTradeById = async (req, res) => {
  try {
    const trade = await Trade.findById(req.params.id);
    if (!trade) {
      return res.status(404).json({ error: "Trade not found" });
    }
    res.status(200).json(trade);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateTrade = async (req, res) => {
  try {
    const trade = await Trade.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!trade) {
      return res.status(404).json({ error: "Trade not found" });
    }
    res.status(200).json(trade);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteTrade = async (req, res) => {
  try {
    const trade = await Trade.findByIdAndDelete(req.params.id);
    if (!trade) {
      return res.status(404).json({ error: "Trade not found" });
    }
    res.status(200).json({ message: "Trade deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createTrade,
  getTrades,
  getTradeById,
  updateTrade,
  deleteTrade,
};
