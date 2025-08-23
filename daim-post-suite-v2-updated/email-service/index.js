const express = require("express");
const pool = require("./db");
const cors = require("cors");
const nodemailer = require("nodemailer");
const bcrypt = require("bcrypt");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(cors());

// ---- Mail transporter (Gmail SMTP) ----
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// ---- Users ----
app.post("/users/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
      [username, email, hashedPassword]
    );
    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Registration failed" });
  }
});

app.post("/users/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
    if (rows.length === 0) return res.status(404).json({ error: "User not found" });
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: "Invalid credentials" });
    res.json({ message: "Login successful", user: { id: user.id, username: user.username, email: user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});

app.get("/users", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT id, username, email, created_at FROM users");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// ---- Emails ----
app.post("/emails/send", async (req, res) => {
  try {
    const { to, subject, body } = req.body;
    if (!to || !subject || !body) {
      return res.status(400).json({ error: "to, subject, body are required" });
    }
    // Save queued
    const [result] = await pool.query(
      "INSERT INTO emails (recipient, subject, body, status) VALUES (?, ?, ?, 'queued')",
      [to, subject, body]
    );
    // Send
    await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to,
      subject,
      html: `<div>${body}</div>`,
    });
    // Mark sent
    await pool.query("UPDATE emails SET status='sent' WHERE id=?", [result.insertId]);
    res.status(201).json({ message: "Email sent", id: result.insertId });
  } catch (err) {
    console.error(err);
    // Try to record failure if an insert happened
    try {
      if (err && err.insertId) {
        await pool.query("UPDATE emails SET status='failed', error=? WHERE id=?", [String(err), err.insertId]);
      }
    } catch(_) {}
    res.status(500).json({ error: "Failed to send email" });
  }
});

app.get("/emails", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM emails ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch emails" });
  }
});

// ---- Deliveries ----
app.post("/deliveries/create", async (req, res) => {
  try {
    const { user_id, address } = req.body;
    if (!user_id || !address) return res.status(400).json({ error: "user_id and address are required" });
    const [result] = await pool.query(
      "INSERT INTO deliveries (user_id, address, status) VALUES (?, ?, 'pending')",
      [user_id, address]
    );
    res.status(201).json({ message: "Delivery created", id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create delivery" });
  }
});

app.get("/deliveries", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT d.id, d.address, d.status, d.created_at, u.username, u.email
       FROM deliveries d JOIN users u ON d.user_id = u.id
       ORDER BY d.id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch deliveries" });
  }
});

app.put("/deliveries/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const allowed = ["pending","in_transit","delivered","cancelled"];
    if (!allowed.includes(status)) return res.status(400).json({ error: "Invalid status" });
    await pool.query("UPDATE deliveries SET status=? WHERE id=?", [status, id]);
    res.json({ message: "Status updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update status" });
  }
});

// ---- Health/DB test ----
app.get("/test-db", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT NOW() as now");
    res.json({ time: rows[0].now });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database connection failed" });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
