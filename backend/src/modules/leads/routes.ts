import { Router } from "express";
import { leadController } from "./controller";
import { validate } from "../../middleware/validate";
import { authMiddleware } from "../../middleware/auth";
import { adminMiddleware } from "../../middleware/admin";
import { createLeadSchema, updateLeadSchema } from "./schema";

const router = Router();

router.post("/", validate(createLeadSchema), leadController.create);

const adminRouter = Router();
adminRouter.use(authMiddleware, adminMiddleware);
adminRouter.get("/", leadController.findAll);
adminRouter.put("/:id", validate(updateLeadSchema), leadController.update);

export { adminRouter };
export default router;
