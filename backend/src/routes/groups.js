const express = require("express");
const router = express.Router();
const Group = require("../models/Group");
const crypto = require("crypto");

// Create group
router.post("/", async (req, res) => {
  try {
    const { name, creator } = req.body;
    if (!creator) return res.status(400).json({ msg: "creator is required" });

    const generateInvite = () => crypto.randomBytes(5).toString("hex");
    let inviteCode = generateInvite();
    while (await Group.findOne({ inviteCode })) {
      inviteCode = generateInvite();
    }

    const group = await Group.create({
      name,
      creator,
      members: [creator],
      inviteCode,
    });

    res.json({ ...group.toObject(), inviteLink: `/?invite=${inviteCode}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Join group
router.post("/join/:inviteCode", async (req, res) => {
  try {
    const { inviteCode } = req.params;
    const { userId } = req.body;

    if (!userId) return res.status(400).json({ msg: "userId is required" });

    const group = await Group.findOne({ inviteCode });
    if (!group) return res.status(404).json({ msg: "Invalid invite link" });

    if (!group.members.some((m) => m.toString() === userId)) {
      group.members.push(userId);
      await group.save();
    }

    res.json({ ...group.toObject(), inviteLink: `/?invite=${inviteCode}` });
  } catch (err) {
    console.error("Error joining group:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Get user groups
router.get("/my/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const groups = await Group.find({ members: userId });
    res.json(
      groups.map((g) => ({
        ...g.toObject(),
        inviteLink: `/?invite=${g.inviteCode}`,
      }))
    );
  } catch (err) {
    console.error("Error fetching groups:", err);
    res.status(500).json({ msg: "Server error" });
  }
});

// Delete group
// Delete group (only creator can delete)
router.delete("/:id/:userId", async (req, res) => {
  try {
    const { id, userId } = req.params;
    const group = await Group.findById(id);

    if (!group) return res.status(404).json({ msg: "Group not found" });
    if (group.creator.toString() !== userId)
      return res.status(403).json({ msg: "Only creator can delete group" });

    await group.deleteOne();
    res.json({ msg: "Group deleted" });
  } catch (err) {
    console.error("Error deleting group:", err);
    res.status(500).json({ msg: "Server error" });
  }
});


module.exports = router;
