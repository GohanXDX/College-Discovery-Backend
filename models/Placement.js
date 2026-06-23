const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/db");

class Placement extends Model {}

Placement.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    avgPackage: {
      type: DataTypes.INTEGER, // INR per year
      allowNull: false,
      defaultValue: 0,
    },
    highestPackage: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    placementRate: {
      type: DataTypes.FLOAT, // percentage, 0-100
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0, max: 100 },
    },
    topRecruiters: {
      // Comma-separated string kept intentionally simple for MVP scope —
      // a production version would normalize this into a Recruiter table.
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "",
    },
  },
  {
    sequelize,
    modelName: "Placement",
    tableName: "placements",
    timestamps: false,
  }
);

module.exports = Placement;
