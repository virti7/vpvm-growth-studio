import { Router } from "express";
import { testimonialController } from "./controller";
import { validate } from "../../middleware/validate";
import { authMiddleware } from "../../middleware/auth";
import { adminMiddleware } from "../../middleware/admin";
import { createTestimonialSchema, updateTestimonialSchema } from "./schema";

const router = Router();

router.get("/", testimonialController.findAll);

const adminRouter = Router();
adminRouter.use(authMiddleware, adminMiddleware);
adminRouter.post("/", validate(createTestimonialSchema), testimonialController.create);
adminRouter.put("/:id", validate(updateTestimonialSchema), testimonialController.update);
adminRouter.delete("/:id", testimonialController.delete);

export { adminRouter };
export default router;
