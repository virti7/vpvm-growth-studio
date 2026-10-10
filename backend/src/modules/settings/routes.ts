import { Router } from "express";
import { settingsController } from "./controller";
import { validate } from "../../middleware/validate";
import { authMiddleware } from "../../middleware/auth";
import { adminMiddleware } from "../../middleware/admin";
import { updateSettingsSchema } from "./schema";

const router = Router();

router.get("/", settingsController.get);

const adminRouter = Router();
adminRouter.use(authMiddleware, adminMiddleware);
adminRouter.put("/", validate(updateSettingsSchema), settingsController.update);

export { adminRouter };
export default router;
