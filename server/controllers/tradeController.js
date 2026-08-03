const fs = require("fs");
const path = require("path");
const ExcelJS = require("exceljs");
const mongoose = require("mongoose");
const Trade = require("../models/Trade");

let inMemoryTrades = [
  {
    _id: "demo-1",
    id: "demo-1",
    market: "Indian Market",
    tradingType: "Futures & Options",
    instrument: "NIFTY 50",
    type: "Buy/Long",
    currency: "INR",
    quantity: 75,
    optionType: "CE / Call",
    strikePrice: 24500,
    entryPrice: 120.5,
    exitPrice: 165.0,
    pnl: 3337.5,
    pnlPercentage: 36.93,
    outcome: "Win",
    notes: "Nifty weekly expiry breakout trade above 24500 resistance.",
    mentalStates: ["Focus", "Confidence"],
    mentalStateImages: [],
    tradeDate: "2026-07-28",
    createdAt: new Date("2026-07-28").toISOString(),
  },
  {
    _id: "demo-2",
    id: "demo-2",
    market: "Indian Market",
    tradingType: "Intraday",
    instrument: "RELIANCE",
    type: "Buy/Long",
    currency: "INR",
    quantity: 100,
    optionType: "N/A",
    entryPrice: 3100.0,
    exitPrice: 3145.0,
    pnl: 4500.0,
    pnlPercentage: 1.45,
    outcome: "Win",
    notes: "Morning VWAP pullback retest with institutional volume.",
    mentalStates: ["Patience", "Calm"],
    mentalStateImages: [],
    tradeDate: "2026-07-25",
    createdAt: new Date("2026-07-25").toISOString(),
  },
  {
    _id: "demo-3",
    id: "demo-3",
    market: "Forex",
    tradingType: "Intraday",
    instrument: "EUR/USD",
    type: "Sell/Short",
    currency: "USD",
    quantity: 100000,
    optionType: "N/A",
    entryPrice: 1.085,
    exitPrice: 1.081,
    pnl: 400.0,
    pnlPercentage: 0.37,
    outcome: "Win",
    notes: "ECB interest rate decision news reaction short.",
    mentalStates: ["Alert", "Focus"],
    mentalStateImages: [],
    tradeDate: "2026-07-20",
    createdAt: new Date("2026-07-20").toISOString(),
  },
  {
    _id: "demo-4",
    id: "demo-4",
    market: "Commodity",
    tradingType: "Futures",
    instrument: "GOLD",
    type: "Buy/Long",
    currency: "USD",
    quantity: 1,
    optionType: "N/A",
    entryPrice: 2400.0,
    exitPrice: 2435.0,
    pnl: 3500.0,
    pnlPercentage: 1.46,
    outcome: "Win",
    notes: "Safe haven gold breakout past historical high level.",
    mentalStates: ["Confidence"],
    mentalStateImages: [],
    tradeDate: "2026-07-15",
    createdAt: new Date("2026-07-15").toISOString(),
  },
  {
    _id: "demo-5",
    id: "demo-5",
    market: "Crypto",
    tradingType: "Investment",
    instrument: "BTC/USDT",
    type: "Buy/Long",
    currency: "USD",
    quantity: 0.5,
    optionType: "N/A",
    entryPrice: 62000.0,
    exitPrice: 67500.0,
    pnl: 2750.0,
    pnlPercentage: 8.87,
    outcome: "Win",
    notes: "Spot BTC accumulation post ETF inflow confirmation.",
    mentalStates: ["Calm", "Patience"],
    mentalStateImages: [],
    tradeDate: "2026-07-10",
    createdAt: new Date("2026-07-10").toISOString(),
  },
];

const isMongoConnected = () =>
  mongoose.connection && mongoose.connection.readyState === 1;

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
    const market = req.body.market || "Indian Market";
    const tradingType = req.body.tradingType || "Intraday";
    const currency =
      req.body.currency || (market === "Indian Market" ? "INR" : "USD");
    const quantity = parseFloat(req.body.quantity) || 1;
    const optionType = req.body.optionType || "N/A";
    const strikePrice = req.body.strikePrice
      ? parseFloat(req.body.strikePrice)
      : undefined;

    const tradeData = {
      market,
      tradingType,
      currency,
      quantity,
      optionType,
      strikePrice,
      instrument: req.body.instrument,
      entryPrice: parseFloat(req.body.entryPrice),
      exitPrice: parseFloat(req.body.exitPrice),
      type: req.body.type || "Buy/Long",
      outcome: req.body.outcome,
      notes: req.body.notes,
      tradeDate: req.body.tradeDate ? new Date(req.body.tradeDate) : new Date(),
      pnl: parseFloat(req.body.pnl),
      pnlPercentage: parseFloat(req.body.pnlPercentage),
      mentalStates,
      mentalStateImages: imagePaths,
    };

    if (isMongoConnected()) {
      const trade = new Trade(tradeData);
      const savedTrade = await trade.save();
      return res.status(201).json(savedTrade);
    }

    const id = Date.now().toString();
    const newTrade = {
      _id: id,
      id: id,
      ...tradeData,
      createdAt: new Date().toISOString(),
    };
    inMemoryTrades.unshift(newTrade);
    res.status(201).json(newTrade);
  } catch (error) {
    console.error("Error creating trade:", error);
    res.status(400).json({ error: error.message });
  }
};

const getTrades = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const trades = await Trade.find().sort({ tradeDate: -1 });
      return res.status(200).json(trades);
    }
    return res.status(200).json(inMemoryTrades);
  } catch (error) {
    console.warn(
      "Mongo query failed, returning in-memory trades",
      error.message,
    );
    return res.status(200).json(inMemoryTrades);
  }
};

const getTradeById = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const trade = await Trade.findById(req.params.id);
      if (!trade) {
        return res.status(404).json({ error: "Trade not found" });
      }
      return res.status(200).json(trade);
    }
    const trade = inMemoryTrades.find(
      (t) => t._id === req.params.id || t.id === req.params.id,
    );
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
    const mentalStates = Array.isArray(req.body.mentalStates)
      ? req.body.mentalStates
      : req.body.mentalStates
        ? JSON.parse(req.body.mentalStates)
        : [];

    const imagePaths = (req.files || []).map(
      (file) => `/uploads/${file.filename}`,
    );

    // client may provide an explicit list of mentalStateImages to keep (JSON string or array)
    const providedImageList = req.body.mentalStateImages
      ? Array.isArray(req.body.mentalStateImages)
        ? req.body.mentalStateImages
        : JSON.parse(req.body.mentalStateImages || "[]")
      : undefined;

    const market = req.body.market || undefined;
    const tradingType = req.body.tradingType || undefined;
    const currency = req.body.currency || undefined;
    const quantity =
      req.body.quantity !== undefined
        ? parseFloat(req.body.quantity)
        : undefined;
    const optionType = req.body.optionType || undefined;
    const strikePrice = req.body.strikePrice
      ? parseFloat(req.body.strikePrice)
      : undefined;

    const tradeData = {};
    if (market !== undefined) tradeData.market = market;
    if (tradingType !== undefined) tradeData.tradingType = tradingType;
    if (currency !== undefined) tradeData.currency = currency;
    if (quantity !== undefined && !isNaN(quantity))
      tradeData.quantity = quantity;
    if (optionType !== undefined) tradeData.optionType = optionType;
    if (strikePrice !== undefined && !isNaN(strikePrice))
      tradeData.strikePrice = strikePrice;
    if (req.body.instrument !== undefined)
      tradeData.instrument = req.body.instrument;
    if (req.body.entryPrice !== undefined)
      tradeData.entryPrice = parseFloat(req.body.entryPrice);
    if (req.body.exitPrice !== undefined)
      tradeData.exitPrice = parseFloat(req.body.exitPrice);
    if (req.body.type !== undefined) tradeData.type = req.body.type;
    if (req.body.outcome !== undefined) tradeData.outcome = req.body.outcome;
    if (req.body.notes !== undefined) tradeData.notes = req.body.notes;
    if (req.body.tradeDate !== undefined)
      tradeData.tradeDate = req.body.tradeDate
        ? new Date(req.body.tradeDate)
        : undefined;
    if (req.body.pnl !== undefined) tradeData.pnl = parseFloat(req.body.pnl);
    if (req.body.pnlPercentage !== undefined)
      tradeData.pnlPercentage = parseFloat(req.body.pnlPercentage);
    if (mentalStates && mentalStates.length)
      tradeData.mentalStates = mentalStates;

    if (isMongoConnected()) {
      const existing = await Trade.findById(req.params.id);
      if (!existing) return res.status(404).json({ error: "Trade not found" });

      if (providedImageList !== undefined) {
        tradeData.mentalStateImages = Array.isArray(providedImageList)
          ? providedImageList
          : [];
        if (imagePaths.length > 0)
          tradeData.mentalStateImages =
            tradeData.mentalStateImages.concat(imagePaths);
      } else if (imagePaths.length > 0) {
        const existingImages = Array.isArray(existing.mentalStateImages)
          ? existing.mentalStateImages
          : [];
        tradeData.mentalStateImages = existingImages.concat(imagePaths);
      }

      const trade = await Trade.findByIdAndUpdate(req.params.id, tradeData, {
        new: true,
        runValidators: true,
      });
      if (!trade) {
        return res.status(404).json({ error: "Trade not found" });
      }
      return res.status(200).json(trade);
    }

    // in-memory fallback
    const index = inMemoryTrades.findIndex(
      (t) => t._id === req.params.id || t.id === req.params.id,
    );
    if (index === -1) {
      return res.status(404).json({ error: "Trade not found" });
    }
    const existing = inMemoryTrades[index];
    const merged = { ...existing, ...tradeData };
    if (providedImageList !== undefined) {
      merged.mentalStateImages = Array.isArray(providedImageList)
        ? providedImageList
        : [];
      if (imagePaths.length > 0)
        merged.mentalStateImages = merged.mentalStateImages.concat(imagePaths);
    } else if (imagePaths.length > 0) {
      merged.mentalStateImages = (existing.mentalStateImages || []).concat(
        imagePaths,
      );
    }
    inMemoryTrades[index] = merged;
    res.status(200).json(merged);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteTrade = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const trade = await Trade.findByIdAndDelete(req.params.id);
      if (!trade) {
        return res.status(404).json({ error: "Trade not found" });
      }
      return res.status(200).json({ message: "Trade deleted" });
    }
    // const initialLen = inMemoryTrades.length;
    // (in-memory delete behaviour currently not implemented)
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const clearAllTrades = async (req, res) => {
  try {
    if (isMongoConnected()) {
      await Trade.deleteMany({});
    }
    // inMemoryTrades = [];
    // res.status(200).json({ message: "All trades cleared" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const exportTrades = async (req, res) => {
  try {
    const trades = isMongoConnected()
      ? await Trade.find().sort({ tradeDate: -1 })
      : inMemoryTrades;

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "TradeLog";
    workbook.created = new Date();
    const worksheet = workbook.addWorksheet("Trade Log");

    worksheet.columns = [
      { header: "Date", key: "date", width: 15 },
      { header: "Market", key: "market", width: 16 },
      { header: "Trading Type", key: "tradingType", width: 18 },
      { header: "Instrument", key: "instrument", width: 18 },
      { header: "Trade Type", key: "type", width: 14 },
      { header: "Quantity/Lot", key: "quantity", width: 12 },
      { header: "Entry Price", key: "entryPrice", width: 12 },
      { header: "Exit Price", key: "exitPrice", width: 12 },
      { header: "Profit", key: "pnl", width: 12 },
      { header: "Profit %", key: "pnlPercentage", width: 12 },
      { header: "Outcome", key: "outcome", width: 12 },
      { header: "Notes", key: "notes", width: 36 },
      { header: "Mental States", key: "mentalStates", width: 24 },
      { header: "Image 1", key: "image1", width: 22 },
      { header: "Image 2", key: "image2", width: 22 },
      { header: "Image 3", key: "image3", width: 22 },
      { header: "Image 4", key: "image4", width: 22 },
      { header: "Image 5", key: "image5", width: 22 },
      { header: "Image Paths", key: "imagePaths", width: 40 },
    ];

    const formatDate = (value) => {
      if (!value) return "";
      if (value instanceof Date) return value.toISOString().split("T")[0];
      if (typeof value === "string") return value.split("T")[0];
      return String(value);
    };

    const normalizeValue = (value) => {
      if (value === undefined || value === null) return "";
      return value;
    };

    trades.forEach((trade) => {
      worksheet.addRow({
        date: formatDate(trade.tradeDate),
        market: normalizeValue(trade.market || "Indian Market"),
        tradingType: normalizeValue(trade.tradingType || "Intraday"),
        instrument: normalizeValue(trade.instrument),
        type: normalizeValue(trade.type),
        quantity: normalizeValue(trade.quantity),
        entryPrice: normalizeValue(trade.entryPrice),
        exitPrice: normalizeValue(trade.exitPrice),
        pnl: normalizeValue(trade.pnl ?? trade.profit),
        pnlPercentage: normalizeValue(
          trade.pnlPercentage ?? trade.profitPercent,
        ),
        outcome: normalizeValue(trade.outcome),
        notes: normalizeValue(trade.notes),
        mentalStates: Array.isArray(trade.mentalStates)
          ? trade.mentalStates.join(", ")
          : normalizeValue(trade.mentalStates),
        image1: "",
        image2: "",
        image3: "",
        image4: "",
        image5: "",
        imagePaths: Array.isArray(trade.mentalStateImages)
          ? trade.mentalStateImages.join(", ")
          : normalizeValue(trade.mentalStateImages),
      });
    });

    worksheet.getRow(1).font = { bold: true };
    trades.forEach((trade, rowIndex) => {
      const rowNumber = rowIndex + 2;
      const row = worksheet.getRow(rowNumber);
      row.height = 110;

      const imageUrls = (trade.mentalStateImages || []).slice(0, 5);
      if (imageUrls.length > 0) {
        const imageCell = worksheet.getRow(rowNumber).getCell(13);
        imageCell.value = `${imageUrls.length} image(s)`;
        imageCell.font = { color: { argb: "FF1565C0" }, underline: true };

        imageUrls.forEach((imageUrl, index) => {
          const relativePath = imageUrl.startsWith("/")
            ? imageUrl.slice(1)
            : imageUrl;
          const fullPath = imageUrl.startsWith("http")
            ? null
            : path.join(__dirname, "..", relativePath);

          if (fullPath && fs.existsSync(fullPath)) {
            const buffer = fs.readFileSync(fullPath);
            const extension = path
              .extname(fullPath)
              .replace(".", "")
              .toLowerCase();
            const safeExt = [
              "png",
              "jpg",
              "jpeg",
              "gif",
              "bmp",
              "webp",
            ].includes(extension)
              ? extension
              : "png";
            const imageId = workbook.addImage({ buffer, extension: safeExt });
            const colIndex = 12 + index;
            worksheet.addImage(imageId, {
              tl: { col: colIndex, row: rowNumber - 1 },
              ext: { width: 120, height: 90 },
            });
          }
        });

        imageCell.note = [
          `Images are embedded in the row for preview.`,
          "",
          ...imageUrls.map((img, idx) => `Image ${idx + 1}: ${img}`),
        ].join("\n");
      }
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="tradelog-export-${new Date().toISOString().split("T")[0]}.xlsx"`,
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Export failed:", error);
    res.status(500).json({ error: error.message });
  }
};

const exportTradesDocx = async (req, res) => {
  try {
    const {
      Document,
      Packer,
      Paragraph,
      TextRun,
      HeadingLevel,
      ImageRun,
    } = require("docx");
    const trades = isMongoConnected()
      ? await Trade.find().sort({ tradeDate: -1 })
      : inMemoryTrades;

    const sections = [];

    const formatDate = (value) => {
      if (!value) return "";
      if (value instanceof Date) return value.toISOString().split("T")[0];
      if (typeof value === "string") return value.split("T")[0];
      return String(value);
    };

    for (const trade of trades) {
      // Heading with large instrument, date, market, category
      const heading = new Paragraph({
        children: [
          new TextRun({
            text: `${trade.instrument || "Untitled Trade"}`,
            bold: true,
            size: 48,
            color: "333333",
          }),
        ],
        spacing: { after: 200 },
      });

      const meta = new Paragraph({
        children: [
          new TextRun({
            text: `Date: ${formatDate(trade.tradeDate)}  `,
            bold: true,
            color: "007ACC",
          }),
          new TextRun({
            text: `Market: ${trade.market || "Indian Market"}  `,
            bold: true,
            color: "008000",
          }),
          new TextRun({
            text: `Category: ${trade.tradingType || "Intraday"}`,
            bold: true,
            color: "A52A2A",
          }),
        ],
        spacing: { after: 200 },
      });

      const bodyParas = [];
      bodyParas.push(
        new Paragraph({
          children: [new TextRun({ text: `Type: ${trade.type || "N/A"}` })],
        }),
      );
      bodyParas.push(
        new Paragraph({
          children: [
            new TextRun({ text: `Quantity/Lot: ${trade.quantity || "-"}` }),
          ],
        }),
      );
      bodyParas.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `Entry: ${trade.entryPrice ?? "-"}   Exit: ${trade.exitPrice ?? "-"}`,
            }),
          ],
        }),
      );
      bodyParas.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `P&L: ${trade.pnl ?? trade.profit ?? "-"}   P&L %: ${trade.pnlPercentage ?? trade.profitPercent ?? "-"}`,
            }),
          ],
        }),
      );
      bodyParas.push(
        new Paragraph({
          children: [new TextRun({ text: `Outcome: ${trade.outcome || "-"}` })],
        }),
      );
      if (trade.notes) {
        bodyParas.push(
          new Paragraph({
            children: [new TextRun({ text: "Notes:", bold: true })],
          }),
        );
        bodyParas.push(
          new Paragraph({ children: [new TextRun({ text: trade.notes })] }),
        );
      }

      // Add images (make them large and centered)
      const imageRuns = [];
      for (const imgPath of trade.mentalStateImages || []) {
        try {
          let buffer = null;
          if (imgPath.startsWith("http://") || imgPath.startsWith("https://")) {
            // fetch remote (use global fetch if available, otherwise try node-fetch)
            let fetchFn = typeof fetch === "function" ? fetch : null;
            if (!fetchFn) {
              try {
                fetchFn = require("node-fetch");
              } catch (e) {
                fetchFn = null;
              }
            }
            if (fetchFn) {
              const r = await fetchFn(imgPath);
              if (r.ok) {
                if (typeof r.arrayBuffer === "function") {
                  const arr = await r.arrayBuffer();
                  buffer = Buffer.from(arr);
                } else if (typeof r.buffer === "function") {
                  buffer = await r.buffer();
                }
              }
            }
          } else {
            const rel = imgPath.startsWith("/") ? imgPath.slice(1) : imgPath;
            const full = path.join(__dirname, "..", rel);
            if (fs.existsSync(full)) buffer = fs.readFileSync(full);
          }
          if (buffer) {
            imageRuns.push(
              new Paragraph({
                children: [
                  new ImageRun({
                    data: buffer,
                    transformation: { width: 600, height: 360 },
                  }),
                ],
                spacing: { after: 200 },
              }),
            );
          }
        } catch (err) {
          // ignore individual image load errors
        }
      }

      sections.push({
        children: [
          heading,
          meta,
          ...bodyParas,
          ...imageRuns,
          new Paragraph({}),
        ],
      });
    }

    const doc = new Document({ sections });
    const buffer = await Packer.toBuffer(doc);

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="tradelog-export-${new Date().toISOString().split("T")[0]}.docx"`,
    );
    res.send(buffer);
  } catch (error) {
    console.error("DOCX export failed:", error);
    res.status(500).json({ error: error.message });
  }
};

const loadDemoTrades = async (req, res) => {
  try {
    // const demoList = [
    //   {
    //     market: "Indian Market",
    //     tradingType: "Futures & Options",
    //     instrument: "NIFTY 50",
    //     type: "Buy/Long",
    //     currency: "INR",
    //     quantity: 75,
    //     optionType: "CE / Call",
    //     strikePrice: 24500,
    //     entryPrice: 120.5,
    //     exitPrice: 165.0,
    //     pnl: 3337.5,
    //     pnlPercentage: 36.93,
    //     outcome: "Win",
    //     notes: "Nifty weekly expiry breakout trade above 24500 resistance.",
    //     mentalStates: ["Focus", "Confidence"],
    //     mentalStateImages: [],
    //     tradeDate: new Date("2026-07-28"),
    //   },
    //   {
    //     market: "Indian Market",
    //     tradingType: "Intraday",
    //     instrument: "RELIANCE",
    //     type: "Buy/Long",
    //     currency: "INR",
    //     quantity: 100,
    //     optionType: "N/A",
    //     entryPrice: 3100.0,
    //     exitPrice: 3145.0,
    //     pnl: 4500.0,
    //     pnlPercentage: 1.45,
    //     outcome: "Win",
    //     notes: "Morning VWAP pullback retest with institutional volume.",
    //     mentalStates: ["Patience", "Calm"],
    //     mentalStateImages: [],
    //     tradeDate: new Date("2026-07-25"),
    //   },
    //   {
    //     market: "Indian Market",
    //     tradingType: "Investment",
    //     instrument: "TCS",
    //     type: "Buy/Long",
    //     currency: "INR",
    //     quantity: 50,
    //     optionType: "N/A",
    //     entryPrice: 4200.0,
    //     exitPrice: 4050.0,
    //     pnl: -7500.0,
    //     pnlPercentage: -3.57,
    //     outcome: "Loss",
    //     notes: "Q1 results sell-off hit stop-loss before recovery.",
    //     mentalStates: ["Fear"],
    //     mentalStateImages: [],
    //     tradeDate: new Date("2026-07-22"),
    //   },
    //   {
    //     market: "Forex",
    //     tradingType: "Intraday",
    //     instrument: "EUR/USD",
    //     type: "Sell/Short",
    //     currency: "USD",
    //     quantity: 100000,
    //     optionType: "N/A",
    //     entryPrice: 1.085,
    //     exitPrice: 1.081,
    //     pnl: 400.0,
    //     pnlPercentage: 0.37,
    //     outcome: "Win",
    //     notes: "ECB interest rate decision news reaction short.",
    //     mentalStates: ["Alert", "Focus"],
    //     mentalStateImages: [],
    //     tradeDate: new Date("2026-07-20"),
    //   },
    //   {
    //     market: "Commodity",
    //     tradingType: "Futures",
    //     instrument: "GOLD",
    //     type: "Buy/Long",
    //     currency: "USD",
    //     quantity: 1,
    //     optionType: "N/A",
    //     entryPrice: 2400.0,
    //     exitPrice: 2435.0,
    //     pnl: 3500.0,
    //     pnlPercentage: 1.46,
    //     outcome: "Win",
    //     notes: "Safe haven gold breakout past historical high level.",
    //     mentalStates: ["Confidence"],
    //     mentalStateImages: [],
    //     tradeDate: new Date("2026-07-15"),
    //   },
    //   {
    //     market: "Crypto",
    //     tradingType: "Investment",
    //     instrument: "BTC/USDT",
    //     type: "Buy/Long",
    //     currency: "USD",
    //     quantity: 0.5,
    //     optionType: "N/A",
    //     entryPrice: 62000.0,
    //     exitPrice: 67500.0,
    //     pnl: 2750.0,
    //     pnlPercentage: 8.87,
    //     outcome: "Win",
    //     notes: "Spot BTC accumulation post ETF inflow confirmation.",
    //     mentalStates: ["Calm", "Patience"],
    //     mentalStateImages: [],
    //     tradeDate: new Date("2026-07-10"),
    //   },
    // ];

    if (isMongoConnected()) {
      await Trade.deleteMany({});
      const created = await Trade.insertMany(demoList);
      return res.status(200).json({ trades: created });
    }

    // inMemoryTrades = demoList.map((item, idx) => ({
    //   _id: `demo-${idx + 1}`,
    //   id: `demo-${idx + 1}`,
    //   ...item,
    //   tradeDate: item.tradeDate.toISOString(),
    //   createdAt: item.tradeDate.toISOString(),
    // }));
    // res.status(200).json({ trades: inMemoryTrades });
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
  clearAllTrades,
  exportTrades,
  loadDemoTrades,
  exportTradesDocx,
};
