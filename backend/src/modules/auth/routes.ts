import { Router } from "express";
import { authController } from "./controller";
import { validate } from "../../middleware/validate";
import { authMiddleware } from "../../middleware/auth";
import { loginSchema } from "./schema";

const router = Router();

router.post("/login", validate(loginSchema), authController.login);
router.get("/me", authMiddleware, authController.me);

export default router;
