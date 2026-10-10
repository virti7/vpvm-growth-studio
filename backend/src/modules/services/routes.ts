import { Router } from "express";
import { serviceController } from "./controller";
import { validate } from "../../middleware/validate";
import { authMiddleware } from "../../middleware/auth";
import { adminMiddleware } from "../../middleware/admin";
import { createServiceSchema, updateServiceSchema } from "./schema";

const router = Router();

router.get("/", serviceController.findAll);

const adminRouter = Router();
adminRouter.use(authMiddleware, adminMiddleware);
adminRouter.post("/", validate(createServiceSchema), serviceController.create);
adminRouter.put("/:id", validate(updateServiceSchema), serviceController.update);
adminRouter.delete("/:id", serviceController.delete);

export { adminRouter };
export default router;
