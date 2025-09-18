import React, { useState, useEffect } from "react";
import { API } from "../api/api.js";
import { io } from "socket.io-client";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import ChatBox from "./ChatBox.jsx";

export default function ChatDashboard({ user }) {
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);

  const location = useLocation();
  const navigate = useNavigate();

  // Normalize user object
  const normalizedUser = user ? { ...user, _id: user._id || user.id } : null;

  // Initialize Socket.IO
  useEffect(() => {
    const newSocket = io("http://localhost:5000");
    setSocket(newSocket);

    newSocket.on("presence:update", (users) => setOnlineUsers(users));

    return () => newSocket.disconnect();
  }, []);

  // Fetch groups for this user
  const fetchGroups = async () => {
    if (!normalizedUser?._id) return;
    try {
      const res = await API.get(`/groups/my/${normalizedUser._id}`);
      setGroups(res.data);
    } catch (err) {
      console.error(
        "Error fetching groups:",
        err.response?.data || err.message
      );
    }
  };

  useEffect(() => {
    fetchGroups();
  }, [normalizedUser]);

  // Handle invite link (join group if not member)
  // Handle invite link joining
  useEffect(() => {
    if (!normalizedUser?._id || !location.search) return;

    const params = new URLSearchParams(location.search);
    const inviteCode = params.get("invite");

    if (inviteCode) {
      const joinGroup = async () => {
        try {
          const res = await API.post(`/groups/join/${inviteCode}`, {
            userId: normalizedUser._id,
          });

          // Add group to state if not already there
          setGroups((prev) => {
            const exists = prev.some((g) => g._id === res.data._id);
            return exists ? prev : [...prev, res.data];
          });

          setSelectedGroup(res.data);
        } catch (err) {
          console.error(
            "Error joining group:",
            err.response?.data || err.message
          );
        }
      };

      joinGroup();
    }
  }, [location.search, normalizedUser]);

  // Auto-select first group if nothing selected
  useEffect(() => {
    if (groups.length && !selectedGroup) {
      setSelectedGroup(groups[0]);
    }
  }, [groups, selectedGroup]);

  // Delete group
  // Add this function inside ChatDashboard
  const handleDeleteGroup = async (groupId) => {
    if (!normalizedUser?._id) return;
    try {
      await API.delete(`/groups/${groupId}/${normalizedUser._id}`);
      setGroups((prev) => prev.filter((g) => g._id !== groupId));

      // Reset selected group if deleted
      if (selectedGroup?._id === groupId) {
        setSelectedGroup(null);
      }
    } catch (err) {
      console.error("Error deleting group:", err.response?.data || err.message);
    }
  };

  return (
    <div style={styles.container}>
      <Sidebar
        groups={groups || []}
        setGroups={setGroups}
        selectedGroup={selectedGroup}
        setSelectedGroup={setSelectedGroup}
        user={normalizedUser}
        API={API}
        socket={socket}
        onlineUsers={onlineUsers || []}
        onDeleteGroup={handleDeleteGroup} // pass delete handler
      />
      <ChatBox group={selectedGroup} user={normalizedUser} socket={socket} />
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    height: "100vh",
    width: "100vw",
    overflow: "hidden",
    fontFamily: "Arial, sans-serif",
    color: "#fff",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
  },
};
