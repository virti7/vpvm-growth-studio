import { Request, Response, NextFunction } from "express";
import { pricingService } from "./service";

export const pricingController = {
  async findAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const plans = await pricingService.findAll();
      return res.json({ success: true, data: plans });
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const plan = await pricingService.create(req.body);
      return res.status(201).json({ success: true, data: plan });
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const plan = await pricingService.update(String(req.params.id), req.body);
      return res.json({ success: true, data: plan });
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await pricingService.delete(String(req.params.id));
      return res.json({ success: true, data: { message: "Pricing plan deleted" } });
    } catch (error) {
      next(error);
    }
  },
};
