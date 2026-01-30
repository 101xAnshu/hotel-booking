import { Router } from "express";
import { createRoomController } from "../controllers/room.controller";
import { authenticate, requireRole } from "../middleware/auth.middleware";
import { validate } from "../middleware/validator.middleware";
import { createRoomSchema } from "../validators/schemas";
import { checkHotelOwnership } from "../controllers/hotel.controller";

const router: Router = Router({ mergeParams: true });

router.post(
  "/:hotelId/rooms",
  authenticate,
  requireRole(["owner"]),
  checkHotelOwnership,
  validate(createRoomSchema),
  createRoomController
);

export default router;
