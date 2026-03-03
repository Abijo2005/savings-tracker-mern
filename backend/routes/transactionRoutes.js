const authMiddleware = require("../middleware/authMiddleware");
const express = require("express");
const router = express.Router();
const Transaction = require("../models/Transaction");

// ➕ Add Transaction
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { type, amount, category } = req.body;
    const newTransaction = new Transaction({
      user: req.user.id,
      type,
      category,
      amount,
    });

    await newTransaction.save();
    res.status(201).json(newTransaction);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 📥 Get All Transactions
router.get("/", authMiddleware, async (req, res) => {
  try {
    const transactions = await Transaction.find({
      user: req.user.id,
    }).sort({ date: -1 });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// ❌ Delete Transaction
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    res.json({ message: "Transaction deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;