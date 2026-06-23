const sequelize = require("../config/db");
const User = require("./User");
const College = require("./College");
const Course = require("./Course");
const Placement = require("./Placement");
const Review = require("./Review");
const SavedCollege = require("./SavedCollege");

// College has many Courses
College.hasMany(Course, { foreignKey: "collegeId", onDelete: "CASCADE" });
Course.belongsTo(College, { foreignKey: "collegeId" });

// College has one Placement record
College.hasOne(Placement, { foreignKey: "collegeId", onDelete: "CASCADE" });
Placement.belongsTo(College, { foreignKey: "collegeId" });

// College has many Reviews, each written by a User
College.hasMany(Review, { foreignKey: "collegeId", onDelete: "CASCADE" });
Review.belongsTo(College, { foreignKey: "collegeId" });
User.hasMany(Review, { foreignKey: "userId", onDelete: "CASCADE" });
Review.belongsTo(User, { foreignKey: "userId" });

// SavedCollege joins User <-> College
User.hasMany(SavedCollege, { foreignKey: "userId", onDelete: "CASCADE" });
SavedCollege.belongsTo(User, { foreignKey: "userId" });
College.hasMany(SavedCollege, { foreignKey: "collegeId", onDelete: "CASCADE" });
SavedCollege.belongsTo(College, { foreignKey: "collegeId" });

module.exports = { sequelize, User, College, Course, Placement, Review, SavedCollege };
