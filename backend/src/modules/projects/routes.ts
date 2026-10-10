import { Router } from "express";
import { projectController } from "./controller";
import { validate } from "../../middleware/validate";
import { authMiddleware } from "../../middleware/auth";
import { adminMiddleware } from "../../middleware/admin";
import { createProjectSchema, updateProjectSchema } from "./schema";

const router = Router();

router.get("/", projectController.findAll);
router.get("/:slug", projectController.findBySlug);

const adminRouter = Router();
adminRouter.use(authMiddleware, adminMiddleware);
adminRouter.post("/", validate(createProjectSchema), projectController.create);
adminRouter.put("/:id", validate(updateProjectSchema), projectController.update);
adminRouter.delete("/:id", projectController.delete);

export { adminRouter };
export default router;
