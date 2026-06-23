const express = require("express");
const { Op } = require("sequelize");
const { College, Course, Placement, Review, User, sequelize } = require("../models");
const { collegeQuerySchema, reviewSchema } = require("../validation");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// GET /api/colleges — search, filter, sort, paginate
router.get("/", async (req, res) => {
  // safeParse means a malformed query string (e.g. minFees=abc) never
  // throws — Zod's coercion just fails for that field and we return a
  // clean 400 instead of an unhandled error.
  const parsed = collegeQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid query parameters", details: parsed.error.flatten() });
  }

  const { search, city, minFees, maxFees, minRating, sort, page, pageSize } = parsed.data;

  const where = {};
  const andConditions = [];

  if (search) {
    andConditions.push({
      [Op.or]: [
        { name: { [Op.iLike]: `%${search}%` } },
        { city: { [Op.iLike]: `%${search}%` } },
      ],
    });
  }
  if (city) andConditions.push({ city: { [Op.iLike]: city } });
  if (minFees !== undefined) andConditions.push({ fees: { [Op.gte]: minFees } });
  if (maxFees !== undefined) andConditions.push({ fees: { [Op.lte]: maxFees } });
  if (minRating !== undefined) andConditions.push({ rating: { [Op.gte]: minRating } });

  if (andConditions.length > 0) where[Op.and] = andConditions;

  const order =
    sort === "fees_asc" ? [["fees", "ASC"]] : sort === "fees_desc" ? [["fees", "DESC"]] : [["rating", "DESC"]];

  try {
    const { count, rows } = await College.findAndCountAll({
      where,
      order,
      offset: (page - 1) * pageSize,
      limit: pageSize,
      attributes: ["id", "name", "city", "state", "fees", "rating"],
    });

    return res.json({
      colleges: rows,
      pagination: {
        page,
        pageSize,
        total: count,
        totalPages: Math.max(1, Math.ceil(count / pageSize)),
      },
    });
  } catch (err) {
    console.error("GET /api/colleges failed:", err);
    return res.status(500).json({ error: "Failed to fetch colleges" });
  }
});

// GET /api/colleges/:id — full detail with courses, placement, reviews
router.get("/:id", async (req, res) => {
  try {
    const college = await College.findByPk(req.params.id, {
      include: [
        { model: Course },
        { model: Placement },
        {
          model: Review,
          include: [{ model: User, attributes: ["name"] }],
          order: [["createdAt", "DESC"]],
        },
      ],
    });

    if (!college) {
      return res.status(404).json({ error: "College not found" });
    }

    return res.json({ college });
  } catch (err) {
    console.error(`GET /api/colleges/${req.params.id} failed:`, err);
    return res.status(500).json({ error: "Failed to fetch college" });
  }
});

// POST /api/colleges/:id/reviews — add a review, requires login
router.post("/:id/reviews", requireAuth, async (req, res) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid review data", details: parsed.error.flatten() });
  }

  try {
    const college = await College.findByPk(req.params.id);
    if (!college) {
      return res.status(404).json({ error: "College not found" });
    }

    const review = await Review.create({
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      userId: req.userId,
      collegeId: req.params.id,
    });

    // Recompute the denormalized average rating so listing/search stays
    // accurate without joining against reviews on every search request.
    const result = await Review.findOne({
      where: { collegeId: req.params.id },
      attributes: [[sequelize.fn("AVG", sequelize.col("rating")), "avgRating"]],
      raw: true,
    });
    const avgRating = Math.round((parseFloat(result.avgRating) || 0) * 10) / 10;
    await college.update({ rating: avgRating });

    return res.status(201).json({ review });
  } catch (err) {
    console.error(`POST /api/colleges/${req.params.id}/reviews failed:`, err);
    return res.status(500).json({ error: "Failed to submit review" });
  }
});

module.exports = router;
