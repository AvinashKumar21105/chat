import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Sidebar({
  groups = [],
  setGroups,
  selectedGroup,
  setSelectedGroup,
  user,
  API,
  socket,
  onlineUsers = [],
  onDeleteGroup, // from ChatDashboard
}) {
  const [newGroupName, setNewGroupName] = useState("");
  const navigate = useNavigate();

  const handleCreateGroup = async () => {
    if (!newGroupName.trim() || !user?._id) {
      console.warn("User ID not found. Cannot create group.");
      return;
    }

    try {
      const res = await API.post("/groups", {
        name: newGroupName,
        creator: user._id,
      });

      setGroups((prev) => [...prev, res.data]);
      setSelectedGroup(res.data);

      navigate(`/?invite=${res.data.inviteCode}`);
      setNewGroupName("");
    } catch (err) {
      console.error("Error creating group:", err.response?.data || err.message);
    }
  };

  const handleSelectGroup = (group) => {
    setSelectedGroup(group);
    navigate(`/?invite=${group.inviteCode}`);
  };

  const handleDeleteGroup = async (e, group) => {
    e.stopPropagation(); // prevent selecting the group on delete
    if (!window.confirm(`Delete group "${group.name}"?`)) return;
    await onDeleteGroup(group._id);
  };

  return (
    <div style={styles.sidebar}>
      <h2 style={styles.title}>Groups</h2>

      <div style={styles.newGroup}>
        <input
          placeholder="New group"
          value={newGroupName}
          onChange={(e) => setNewGroupName(e.target.value)}
          style={styles.input}
        />
        <button onClick={handleCreateGroup} style={styles.button}>
          Create
        </button>
      </div>

      <div style={styles.groupList}>
        {(groups || []).map((g) => (
          <div
            key={g._id}
            style={{
              ...styles.groupItem,
              backgroundColor:
                selectedGroup?._id === g._id
                  ? "rgba(255,255,255,0.2)"
                  : "transparent",
            }}
            onClick={() => handleSelectGroup(g)}
          >
            <div style={styles.groupHeader}>
              <span>{g.name}</span>
              {user?._id === g.creator && (
                <button
                  style={styles.deleteBtn}
                  onClick={(e) => handleDeleteGroup(e, g)}
                >
                  ✕
                </button>
              )}
            </div>

            <div style={styles.invite}>
              <a
                href={`${window.location.origin}/?invite=${g.inviteCode}`}
                target="_blank"
                rel="noreferrer"
              >
                Invite Link
              </a>
            </div>
          </div>
        ))}
      </div>

      <div style={styles.onlineUsers}>
        <strong>Online:</strong>{" "}
        {onlineUsers.map((id) => (id === user._id ? "You" : id)).join(", ") ||
          "None"}
      </div>
    </div>
  );
}

const styles = {
  sidebar: {
    width: "250px",
    padding: "1rem",
    display: "flex",
    flexDirection: "column",
    background: "rgba(0,0,0,0.2)",
    height: "100vh",
    gap: "1rem",
  },
  title: { fontSize: "1.5rem", marginBottom: "1rem" },
  newGroup: { display: "flex", gap: "0.5rem", marginBottom: "1rem" },
  input: { flex: 1, padding: "0.5rem", borderRadius: "8px", border: "none" },
  button: {
    padding: "0.5rem 1rem",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    background: "#fff",
    color: "#764ba2",
    fontWeight: "bold",
  },
  groupList: {
    flex: 1,
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  groupItem: {
    padding: "0.5rem 1rem",
    borderRadius: "10px",
    cursor: "pointer",
  },
  groupHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  deleteBtn: {
    background: "transparent",
    border: "none",
    color: "#ff6b6b",
    cursor: "pointer",
    fontSize: "1rem",
  },
  invite: { fontSize: "0.8rem", color: "#fff", marginTop: "0.2rem" },
  onlineUsers: { fontSize: "0.9rem", marginTop: "1rem", opacity: 0.8 },
};
