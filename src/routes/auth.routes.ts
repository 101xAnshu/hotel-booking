import { Router } from "express";
import { signupController, loginController } from "../controllers/auth.controller";
import { validate } from "../middleware/validator.middleware";
import { signupSchema, loginSchema } from "../validators/schemas";

const router: Router = Router();

router.post("/signup", validate(signupSchema), signupController);
router.post("/login", validate(loginSchema), loginController);

export default router;
