// backend/src/server.js
require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const connectDB = require("./db");
const Message = require("./models/Message");
const Group = require("./models/Group");
const User = require("./models/User");

connectDB(); // Connect to MongoDB

const app = express();
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require("./routes/auth");
const groupRoutes = require("./routes/groups");
const messageRoutes = require("./routes/messages");

app.use("/api/auth", authRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/messages", messageRoutes);

// HTTP + Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "http://localhost:5173", methods: ["GET", "POST"] },
});

// Make io accessible in routes if needed
app.set("io", io);

io.on("connection", (socket) => {
  console.log(`[${new Date().toISOString()}] ✅ New client connected: ${socket.id}`);

  socket.on("join-group", (groupId) => {
    socket.join(groupId);
  });

  socket.on("typing", ({ groupId, userName, isTyping }) => {
    socket.to(groupId).emit("typing", { userName, isTyping });
  });

  // Send message (no auth, userId/name passed from client)
  // server.js (send-message)
  socket.on("send-message", async ({ groupId, userId, userName, content, tempId }) => {
    try {
      console.log(`Message from ${userName}: "${content}"`);
      const group = await Group.findById(groupId);
      const status = group.members
        .filter((m) => m.toString() !== userId)
        .map((m) => ({ user: m, delivered: false, seen: false }));

      const msg = await Message.create({
        group: groupId,
        sender: userId,
        content,
        status,
      });

      await msg.populate("sender", "name");

      const emitData = {
        _id: msg._id,
        group: groupId,
        sender: { _id: userId, name: userName },
        content: msg.content,
        createdAt: msg.createdAt,
        status: msg.status,
        tempId: tempId, // Include tempId for replacement
      };

      io.to(groupId).emit("receive-message", emitData);
    } catch (err) {
      console.error("Error sending message:", err);
    }
  });

  socket.on("message-seen", async ({ groupId, userId }) => {
    try {
      const messages = await Message.updateMany(
        { group: groupId, "status.user": userId, "status.seen": false },
        { $set: { "status.$.seen": true } }
      );

      io.to(groupId).emit("message-seen-update", { groupId, userId });
    } catch (err) {
      console.error(err);
    }
  });


  socket.on("disconnect", () => {
    console.log(`[${new Date().toISOString()}] ❌ Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
