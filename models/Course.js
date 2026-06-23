const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/db");

class Course extends Model {}

Course.init(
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
    duration: {
      type: DataTypes.STRING, // e.g. "4 years" — kept as a free-text label intentionally
      allowNull: false,
    },
    fees: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 0 },
    },
  },
  {
    sequelize,
    modelName: "Course",
    tableName: "courses",
    timestamps: false,
  }
);

module.exports = Course;
