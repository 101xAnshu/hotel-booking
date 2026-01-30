import { Router } from "express";
import { createReviewController } from "../controllers/review.controller";
import { authenticate, requireRole } from "../middleware/auth.middleware";
import { validate } from "../middleware/validator.middleware";
import { createReviewSchema } from "../validators/schemas";

const router: Router = Router();

router.post(
  "/",
  authenticate,
  requireRole(["customer"]),
  validate(createReviewSchema),
  createReviewController
);

export default router;
