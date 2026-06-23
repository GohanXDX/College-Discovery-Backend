// Sequelize connection setup. We read DATABASE_URL as a single connection
// string (matches how Neon/Railway/Render give you credentials) instead of
// separate host/user/pass vars — simpler to copy-paste from the DB provider.
const { Sequelize } = require("sequelize");
require("dotenv").config();

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
}

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  logging: false,
  dialectOptions: {
    // Most managed Postgres providers (Neon, Railway, Render) require SSL.
    // rejectUnauthorized: false avoids local CA cert issues in dev.
    ssl: process.env.DB_SSL === "false" ? false : { require: true, rejectUnauthorized: false },
  },
});

module.exports = sequelize;
