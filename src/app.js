const express = require("express");
const cors = require("cors");
const pool = require("./db/mysql");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", async (_req, res, next) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (err) {
    next(err);
  }
});

module.exports = app;