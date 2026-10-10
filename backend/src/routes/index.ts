import { Router } from "express";
import authRoutes from "../modules/auth/routes";
import projectsRoutes, { adminRouter as projectsAdminRouter } from "../modules/projects/routes";
import servicesRoutes, { adminRouter as servicesAdminRouter } from "../modules/services/routes";
import pricingRoutes, { adminRouter as pricingAdminRouter } from "../modules/pricing/routes";
import testimonialsRoutes, { adminRouter as testimonialsAdminRouter } from "../modules/testimonials/routes";
import leadsRoutes, { adminRouter as leadsAdminRouter } from "../modules/leads/routes";
import settingsRoutes, { adminRouter as settingsAdminRouter } from "../modules/settings/routes";
import uploadRoutes from "../modules/uploads/routes";

const router = Router();

// Public routes
router.use("/auth", authRoutes);
router.use("/projects", projectsRoutes);
router.use("/services", servicesRoutes);
router.use("/pricing", pricingRoutes);
router.use("/testimonials", testimonialsRoutes);
router.use("/leads", leadsRoutes);
router.use("/settings", settingsRoutes);

// Admin routes
router.use("/admin/projects", projectsAdminRouter);
router.use("/admin/services", servicesAdminRouter);
router.use("/admin/pricing", pricingAdminRouter);
router.use("/admin/testimonials", testimonialsAdminRouter);
router.use("/admin/leads", leadsAdminRouter);
router.use("/admin/settings", settingsAdminRouter);
router.use("/uploads", uploadRoutes);

export default router;
