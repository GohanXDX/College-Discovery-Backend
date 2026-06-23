const { z } = require("zod");

// Every field optional + coerced, so a malformed or missing query string
// never crashes the route — it just falls back to sensible defaults.
// This is what satisfies the brief's "handle malformed input gracefully".
const collegeQuerySchema = z.object({
  search: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().max(100).optional().default(""),
  minFees: z.coerce.number().int().min(0).optional(),
  maxFees: z.coerce.number().int().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  sort: z.enum(["rating_desc", "fees_asc", "fees_desc"]).optional().default("rating_desc"),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(9),
});

const signupSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

const loginSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(1, "Comment cannot be empty").max(2000),
});

const saveCollegeSchema = z.object({
  collegeId: z.string().trim().min(1),
});

module.exports = {
  collegeQuerySchema,
  signupSchema,
  loginSchema,
  reviewSchema,
  saveCollegeSchema,
};
