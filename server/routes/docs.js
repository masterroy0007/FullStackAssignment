const express = require("express");
const Document = require("../models/Document");
const auth = require("../middleware/auth");   // ✅ import middleware

const router = express.Router();

// Create document
router.post("/", auth, async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) return res.status(400).json({ msg: "All fields required" });

    const newDoc = new Document({
      title,
      content,
      summary: content.substring(0, 100) + "...",
      tags: ["auto", "generated"],
      createdBy: req.user._id,  // ✅ now we have real user object
    });

    await newDoc.save();
    res.json(newDoc);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Get all documents
router.get("/", auth, async (req, res) => {
  try {
    const docs = await Document.find().populate("createdBy", "email");
    res.json(docs);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Search
router.get("/search", auth, async (req, res) => {
  try {
    const { query } = req.query;
    const docs = await Document.find({
      $or: [
        { title: new RegExp(query, "i") },
        { content: new RegExp(query, "i") },
        { tags: new RegExp(query, "i") },
      ],
    });
    res.json(docs);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

module.exports = router;
