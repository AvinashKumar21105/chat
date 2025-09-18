import React, { useState, useEffect, useRef } from "react";
import { API } from "../api/api.js";

export default function ChatBox({ group, user, socket }) {
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);

  // Fetch old messages when group changes
useEffect(() => {
  if (!group?._id) return;

  const fetchMessages = async () => {
    try {
      const res = await API.get(`/messages/${group._id}`);
      const msgs = res.data || [];

      // Mark messages sent by others as seen by current user
      const updatedMsgs = msgs.map((msg) => {
        if (msg.sender._id !== user._id) {
          const newStatus = msg.status?.map((s) =>
            s.user === user._id ? { ...s, seen: true } : s
          );
          return { ...msg, status: newStatus };
        }
        return msg;
      });

      setMessages(updatedMsgs);

      // Notify server that this user has seen all messages
      socket.emit("message-seen", { groupId: group._id, userId: user._id });
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  fetchMessages();
}, [group, socket, user._id]);


  // Join socket room + handle socket events
  useEffect(() => {
    if (!group || !socket) return;

    socket.emit("join-group", group._id);

    const handleReceive = (msg) => {
      console.log(`[${new Date().toISOString()}] Frontend - RECEIVED message:`, {
        _id: msg._id,
        sender: msg.sender._id,
        content: msg.content,
        tempId: msg.tempId,
        group: msg.group
      });

      if (msg.group === group._id) {
        // If message is from current user, replace temp message
        if (msg.sender._id === user._id) {
          console.log(`[${new Date().toISOString()}] Frontend - Message from current user, attempting to replace temp message. tempId: ${msg.tempId}, msg._id: ${msg._id}`);
          setMessages((prev) => {
            console.log(`[${new Date().toISOString()}] Frontend - Current messages before replacement:`, prev.map(m => ({ id: m._id, tempId: m.tempId, content: m.content })));
            const newMessages = prev.map((m) => {
              const shouldReplace = m._id === msg._id || m.tempId === msg.tempId;
              if (shouldReplace) {
                console.log(`[${new Date().toISOString()}] Frontend - Replacing message with tempId ${m.tempId} or _id ${m._id}`);
              }
              return shouldReplace ? msg : m;
            });
            console.log(`[${new Date().toISOString()}] Frontend - Messages after replacement:`, newMessages.map(m => ({ id: m._id, tempId: m.tempId, content: m.content })));
            return newMessages;
          });
        } else {
          // Add message from others
          console.log(`[${new Date().toISOString()}] Frontend - Adding message from other user: ${msg.sender._id}`);
          setMessages((prev) => {
            console.log(`[${new Date().toISOString()}] Frontend - Adding to messages list, current count: ${prev.length}`);
            return [...prev, msg];
          });
          socket.emit("message-seen", { groupId: group._id, userId: user._id });
        }
      }
    };

    const handleTyping = ({ userId, isTyping, userName }) => {
      setTypingUsers((prev) => {
        if (isTyping && !prev.some((u) => u.id === userId)) {
          return [...prev, { id: userId, name: userName }];
        }
        if (!isTyping) {
          return prev.filter((u) => u.id !== userId);
        }
        return prev;
      });
    };

    const handleSeenUpdate = ({ groupId, userId }) => {
      if (groupId !== group._id) return;

      setMessages((prev) =>
        prev.map((msg) => {
          if (msg.sender._id !== userId) {
            const newStatus = msg.status?.map((s) =>
              s.user === userId ? { ...s, seen: true } : s
            );
            return { ...msg, status: newStatus };
          }
          return msg;
        })
      );
    };

    socket.on("receive-message", handleReceive);
    socket.on("typing", handleTyping);
    socket.on("message-seen-update", handleSeenUpdate);

    return () => {
      socket.off("receive-message", handleReceive);
      socket.off("typing", handleTyping);
      socket.off("message-seen-update", handleSeenUpdate);
    };
  }, [group, socket, user._id]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Send message
  const handleSend = async () => {
    if (!newMsg.trim()) return;

    const tempId = Date.now();
    console.log(`[${new Date().toISOString()}] Frontend - handleSend called, tempId: ${tempId}, content: "${newMsg}"`);

    const tempMsg = {
      tempId: tempId,
      sender: { _id: user._id, name: user.name },
      content: newMsg,
      createdAt: new Date().toISOString(),
      group: group._id,
      status: group.members
        .filter((m) => m._id !== user._id)
        .map((m) => ({ user: m._id, delivered: false, seen: false })),
    };

    console.log(`[${new Date().toISOString()}] Frontend - Adding temp message to state:`, tempMsg);
    setMessages((prev) => {
      console.log(`[${new Date().toISOString()}] Frontend - Previous messages count: ${prev.length}`);
      return [...prev, tempMsg];
    });

    console.log(`[${new Date().toISOString()}] Frontend - Emitting send-message via socket`);
    socket.emit("send-message", {
      groupId: group._id,
      userId: user._id,
      userName: user.name,
      content: newMsg,
      tempId: tempId,
    });

    setNewMsg("");
    socket.emit("typing", {
      groupId: group._id,
      userId: user._id,
      userName: user.name,
      isTyping: false,
    });
  };

  // Typing event
  const handleTyping = (e) => {
    setNewMsg(e.target.value);
    socket.emit("typing", {
      groupId: group._id,
      userId: user._id,
      userName: user.name,
      isTyping: e.target.value.length > 0,
    });
  };

  if (!group)
    return <div style={styles.noGroup}>Select a group to start chatting</div>;

  return (
    <div style={styles.chatContainer}>
      <div style={styles.topBar}>{group.name}</div>

      <div style={styles.messages}>
        {messages.map((msg) => {
          const isMe = msg.sender._id === user._id;
          const seenByAll =
            isMe && msg.status?.every((s) => s.seen || s.user === user._id);

          return (
            <div
              key={msg._id || msg.tempId}
              style={{
                ...styles.message,
                alignSelf: isMe ? "flex-end" : "flex-start",
                backgroundColor: isMe ? "#764ba2" : "rgba(255,255,255,0.2)",
                color: isMe ? "#fff" : "#000",
              }}
            >
              {!isMe && <strong>{msg.sender.name}: </strong>}
              {msg.content}
              <div style={styles.timestamp}>
                {new Date(msg.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                {isMe && (
                  <span style={{ marginLeft: 5 }}>
                    {seenByAll ? "✔✔" : "✔"}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {typingUsers.length > 0 && (
        <div style={styles.typing}>
          {typingUsers
            .filter((u) => u.id !== user._id)
            .map((u) => u.name)
            .join(", ")}{" "}
          {typingUsers.length > 1 ? "are" : "is"} typing...
        </div>
      )}

      <div style={styles.inputContainer}>
        <input
          type="text"
          placeholder="Type a message..."
          value={newMsg}
          onChange={handleTyping}
          style={styles.input}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <button onClick={handleSend} style={styles.sendBtn}>
          Send
        </button>
      </div>
    </div>
  );
}

const styles = {
  chatContainer: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    background: "rgba(0,0,0,0.05)",
    padding: "1rem",
    height: "100%",
  },
  topBar: { fontSize: "1.5rem", marginBottom: "1rem", fontWeight: "bold" },
  messages: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    overflowY: "auto",
    gap: "0.5rem",
    marginBottom: "0.5rem",
  },
  message: {
    maxWidth: "60%",
    padding: "0.5rem 1rem",
    borderRadius: "12px",
    display: "flex",
    flexDirection: "column",
    gap: "0.2rem",
  },
  timestamp: { fontSize: "0.7rem", alignSelf: "flex-end", opacity: 0.7 },
  inputContainer: { display: "flex", gap: "0.5rem" },
  input: { flex: 1, padding: "0.5rem", borderRadius: "8px", border: "none" },
  sendBtn: {
    padding: "0.5rem 1rem",
    borderRadius: "8px",
    border: "none",
    background: "#764ba2",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
  },
  typing: { fontStyle: "italic", fontSize: "0.8rem", marginBottom: "0.5rem" },
  noGroup: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "1.5rem",
  },
};
