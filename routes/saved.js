const express = require("express");
const { SavedCollege, College } = require("../models");
const { saveCollegeSchema } = require("../validation");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// All routes here require auth — saved colleges are always scoped to
// req.userId from the verified JWT, never trusted from the request body.
router.use(requireAuth);

// GET /api/saved
router.get("/", async (req, res) => {
  try {
    const saved = await SavedCollege.findAll({
      where: { userId: req.userId },
      order: [["savedAt", "DESC"]],
      include: [{ model: College }],
    });
    return res.json({ saved });
  } catch (err) {
    console.error("GET /api/saved failed:", err);
    return res.status(500).json({ error: "Failed to fetch saved colleges" });
  }
});

// POST /api/saved  { collegeId }
router.post("/", async (req, res) => {
  const parsed = saveCollegeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request", details: parsed.error.flatten() });
  }

  try {
    const college = await College.findByPk(parsed.data.collegeId);
    if (!college) {
      return res.status(404).json({ error: "College not found" });
    }

    // findOrCreate avoids a duplicate-key error if the user double-clicks "save"
    const [saved] = await SavedCollege.findOrCreate({
      where: { userId: req.userId, collegeId: parsed.data.collegeId },
    });

    return res.status(201).json({ saved });
  } catch (err) {
    console.error("POST /api/saved failed:", err);
    return res.status(500).json({ error: "Failed to save college" });
  }
});

// DELETE /api/saved/:collegeId
router.delete("/:collegeId", async (req, res) => {
  try {
    await SavedCollege.destroy({
      where: { userId: req.userId, collegeId: req.params.collegeId },
    });
    return res.json({ success: true });
  } catch (err) {
    console.error(`DELETE /api/saved/${req.params.collegeId} failed:`, err);
    return res.status(500).json({ error: "Failed to unsave college" });
  }
});

module.exports = router;
