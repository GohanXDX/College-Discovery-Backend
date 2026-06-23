const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/db");

class College extends Model {}

College.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    city: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    fees: {
      // Annual fees in INR. Stored as integer (no paise) to avoid float
      // rounding issues when filtering/sorting by fee ranges.
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 0 },
    },
    rating: {
      // Denormalized average of all reviews for this college. Recalculated
      // on every new review write — see routes/reviews.js. Trades a tiny
      // bit of write cost for fast reads on the listing/search page, which
      // is hit far more often than review submission.
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0, max: 5 },
    },
    overview: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "College",
    tableName: "colleges",
    timestamps: true,
    indexes: [{ fields: ["city"] }, { fields: ["fees"] }, { fields: ["rating"] }],
  }
);

module.exports = College;
