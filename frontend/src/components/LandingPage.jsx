import React from "react";
import { motion } from "framer-motion";

export default function LandingPage({ onLoginClick, onRegisterClick }) {
  return (
    <div style={styles.container}>
      {/* Animated Background Circles */}
      <motion.div
        style={styles.circle1}
        animate={{ scale: [1, 1.2, 1], rotate: [0, 360, 0] }}
        transition={{ repeat: Infinity, duration: 20 }}
      />
      <motion.div
        style={styles.circle2}
        animate={{ scale: [1, 1.1, 1], rotate: [0, -360, 0] }}
        transition={{ repeat: Infinity, duration: 25 }}
      />
      <motion.div
        style={styles.circle3}
        animate={{ scale: [1, 1.15, 1], rotate: [0, 360, 0] }}
        transition={{ repeat: Infinity, duration: 30 }}
      />

      {/* Main Content */}
      <div style={styles.content}>
        <motion.h1
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5 }}
          style={styles.title}
        >
          ChatVerse
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2 }}
          style={styles.subtitle}
        >
          Connect, chat, and collaborate instantly with friends and groups
        </motion.p>

        <motion.div
          style={styles.buttons}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
        >
          <motion.button
            style={styles.loginBtn}
            whileHover={{
              scale: 1.1,
              backgroundColor: "#fff",
              color: "#764ba2",
            }}
            whileTap={{ scale: 0.95 }}
            onClick={onLoginClick}
          >
            Login
          </motion.button>
          <motion.button
            style={styles.registerBtn}
            whileHover={{
              scale: 1.1,
              backgroundColor: "#764ba2",
              color: "#fff",
            }}
            whileTap={{ scale: 0.95 }}
            onClick={onRegisterClick}
          >
            Register
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    position: "relative",
    width: "100vw",
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
    overflow: "hidden",
    fontFamily: "'Poppins', sans-serif",
  },
  circle1: {
    position: "absolute",
    width: "40vw",
    height: "40vw",
    minWidth: 300,
    minHeight: 300,
    borderRadius: "50%",
    background: "rgba(255, 255, 255, 0.08)",
    top: "10%",
    left: "10%",
  },
  circle2: {
    position: "absolute",
    width: "50vw",
    height: "50vw",
    minWidth: 400,
    minHeight: 400,
    borderRadius: "50%",
    background: "rgba(255, 255, 255, 0.05)",
    top: "50%",
    left: "65%",
  },
  circle3: {
    position: "absolute",
    width: "30vw",
    height: "30vw",
    minWidth: 250,
    minHeight: 250,
    borderRadius: "50%",
    background: "rgba(255, 255, 255, 0.1)",
    top: "75%",
    left: "20%",
  },
  content: {
    zIndex: 10,
    textAlign: "center",
    color: "#fff",
    maxWidth: "700px",
    padding: "0 20px",
  },
  title: { fontSize: "4rem", fontWeight: "bold", marginBottom: "1rem" },
  subtitle: { fontSize: "1.5rem", marginBottom: "2rem" },
  buttons: {
    display: "flex",
    justifyContent: "center",
    gap: "1rem",
    flexWrap: "wrap",
  },
  loginBtn: {
    padding: "0.8rem 2rem",
    fontSize: "1rem",
    borderRadius: "10px",
    border: "2px solid #fff",
    backgroundColor: "transparent",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "bold",
    transition: "all 0.3s",
  },
  registerBtn: {
    padding: "0.8rem 2rem",
    fontSize: "1rem",
    borderRadius: "10px",
    border: "2px solid #fff",
    backgroundColor: "#fff",
    color: "#764ba2",
    cursor: "pointer",
    fontWeight: "bold",
    transition: "all 0.3s",
  },
};
