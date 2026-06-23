require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { sequelize } = require("./models");

const authRoutes = require("./routes/auth");
const collegeRoutes = require("./routes/colleges");
const savedRoutes = require("./routes/saved");

const app = express();

app.use(cors()); // open CORS for this MVP; lock to a specific origin in production
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/colleges", collegeRoutes);
app.use("/api/saved", savedRoutes);

// Catch-all error handler — guarantees the API never crashes the process
// or leaks a stack trace to the client on an unexpected error.
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Something went wrong on our end" });
});

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log("Database connected.");

    // sync() creates tables if they don't exist yet — fine for this MVP.
    // A production app would use sequelize migrations instead.
    await sequelize.sync();
    console.log("Models synced.");

    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();
