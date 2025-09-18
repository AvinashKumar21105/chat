// backend/src/routes/messages.js
const express = require("express");
const Message = require("../models/Message");
const User = require("../models/User");
const router = express.Router();

// Get messages for a group
router.get("/:groupId", async (req, res) => {
  try {
    const { groupId } = req.params;
    const messages = await Message.find({ group: groupId })
      .populate("sender", "name avatar") 
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    console.error("Error fetching messages:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Send message
router.post("/send", async (req, res) => {
  try {
    const { groupId, userId, content } = req.body;

    if (!groupId || !userId || !content) {
      return res
        .status(400)
        .json({ msg: "groupId, userId, and content are required" });
    }

    // Create and save message
    const msg = await Message.create({
      group: groupId,
      sender: userId, 
      content,
    });

    // Populate sender details (name, avatar, etc.)
    await msg.populate("sender", "name avatar");

    res.json(msg);
  } catch (err) {
    console.error("Error sending message:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
