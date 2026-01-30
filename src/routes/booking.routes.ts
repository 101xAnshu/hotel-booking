import { Router } from "express";
import {
  createBookingController,
  getUserBookingsController,
  cancelBookingController,
} from "../controllers/booking.controller";
import { authenticate, requireRole } from "../middleware/auth.middleware";
import { validate } from "../middleware/validator.middleware";
import { createBookingSchema } from "../validators/schemas";

const router: Router = Router();

router.post(
  "/",
  authenticate,
  requireRole(["customer"]),
  validate(createBookingSchema),
  createBookingController
);

router.get("/", authenticate, requireRole(["customer"]), getUserBookingsController);
router.put("/:bookingId/cancel", authenticate, requireRole(["customer"]), cancelBookingController);

export default router;
