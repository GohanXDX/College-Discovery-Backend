const { DataTypes, Model } = require("sequelize");
const sequelize = require("../config/db");

// Explicit join table (not Sequelize's implicit belongsToMany) so we can
// add fields later (e.g. notes, priority) without a breaking migration,
// and so "unsave" is a simple, obvious delete on a real row.
class SavedCollege extends Model {}

SavedCollege.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    savedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    modelName: "SavedCollege",
    tableName: "saved_colleges",
    timestamps: false,
    indexes: [{ unique: true, fields: ["userId", "collegeId"] }], // prevents duplicate saves
  }
);

module.exports = SavedCollege;
