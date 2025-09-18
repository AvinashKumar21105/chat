// backend/src/models/Group.js
const mongoose = require("mongoose");

const GroupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    inviteCode: { type: String, unique: true, required: true }, // unique code for join link
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], // ✅ ObjectIds only
  },
  { timestamps: true }
);

module.exports = mongoose.model("Group", GroupSchema);
