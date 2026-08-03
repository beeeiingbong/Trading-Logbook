const express = require("express");
const multer = require("multer");
const path = require("path");
const router = express.Router();
const tradeController = require("../controllers/tradeController");

const uploadStorage = multer.diskStorage({
  destination: (req, file, cb) =>
    cb(null, path.join(__dirname, "..", "uploads")),
  filename: (req, file, cb) => {
    const safeName = `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage: uploadStorage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /^(image\/|video\/)/;
    cb(null, allowed.test(file.mimetype));
  },
});

router.get("/", tradeController.getTrades);
router.get("/export", tradeController.exportTrades);
router.get("/export/docx", tradeController.exportTradesDocx);
router.get("/:id", tradeController.getTradeById);
router.post(
  "/submit",
  upload.array("mentalStateImages", 5),
  tradeController.createTrade,
);
router.put(
  "/:id",
  upload.array("mentalStateImages", 5),
  tradeController.updateTrade,
);
router.delete("/:id", tradeController.deleteTrade);

module.exports = router;
