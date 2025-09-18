import React, { useState } from "react";
import { API } from "../api/api.js";
import { motion } from "framer-motion";

export default function Register({ onRegisterSuccess, onClose }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/auth/register", { name, email, password });
      onRegisterSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.msg || "Registration failed");
    }
  };

  return (
    <motion.div
      style={styles.overlay}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        style={styles.modal}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
      >
        <h2 style={styles.title}>Register</h2>
        <form onSubmit={handleRegister} style={styles.form}>
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={styles.input}
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={styles.input}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.input}
          />
          {error && <p style={styles.error}>{error}</p>}
          <button type="submit" style={styles.button}>
            Register
          </button>
        </form>
        <button onClick={onClose} style={styles.closeBtn}>
          ✖
        </button>
      </motion.div>
    </motion.div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 20,
  },
  modal: {
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    padding: "2rem",
    borderRadius: "20px",
    width: "350px",
    position: "relative",
    color: "#fff",
    textAlign: "center",
    boxShadow: "0 15px 35px rgba(0,0,0,0.4)",
  },
  title: { fontSize: "2rem", marginBottom: "1rem", fontWeight: "bold" },
  form: { display: "flex", flexDirection: "column", gap: "1rem" },
  input: {
    padding: "0.8rem",
    borderRadius: "10px",
    border: "none",
    fontSize: "1rem",
  },
  button: {
    padding: "0.8rem",
    borderRadius: "10px",
    border: "none",
    backgroundColor: "#fff",
    color: "#764ba2",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "1rem",
    transition: "all 0.3s",
  },
  error: { color: "#ffd700", fontWeight: "bold" },
  closeBtn: {
    position: "absolute",
    top: "10px",
    right: "10px",
    background: "transparent",
    border: "none",
    fontSize: "1.3rem",
    color: "#fff",
    cursor: "pointer",
  },
};
