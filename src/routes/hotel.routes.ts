import { Router } from "express";
import {
  createHotelController,
  searchHotelsController,
  getHotelByIdController,
  checkHotelOwnership,
} from "../controllers/hotel.controller";
import { authenticate, requireRole } from "../middleware/auth.middleware";
import { validate } from "../middleware/validator.middleware";
import { createHotelSchema } from "../validators/schemas";

const router: Router = Router();

router.post(
  "/",
  authenticate,
  requireRole(["owner"]),
  validate(createHotelSchema),
  createHotelController
);

router.get("/", authenticate, searchHotelsController);
router.get("/:hotelId", authenticate, getHotelByIdController);

export default router;
