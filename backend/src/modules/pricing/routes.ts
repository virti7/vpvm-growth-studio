import { Router } from "express";
import { pricingController } from "./controller";
import { validate } from "../../middleware/validate";
import { authMiddleware } from "../../middleware/auth";
import { adminMiddleware } from "../../middleware/admin";
import { createPricingSchema, updatePricingSchema } from "./schema";

const router = Router();

router.get("/", pricingController.findAll);

const adminRouter = Router();
adminRouter.use(authMiddleware, adminMiddleware);
adminRouter.post("/", validate(createPricingSchema), pricingController.create);
adminRouter.put("/:id", validate(updatePricingSchema), pricingController.update);
adminRouter.delete("/:id", pricingController.delete);

export { adminRouter };
export default router;
