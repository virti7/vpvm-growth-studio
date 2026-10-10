import { Request, Response, NextFunction } from "express";
import { leadService } from "./service";

export const leadController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const lead = await leadService.create(req.body);
      return res.status(201).json({ success: true, data: lead });
    } catch (error) {
      next(error);
    }
  },

  async findAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const leads = await leadService.findAll();
      return res.json({ success: true, data: leads });
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const lead = await leadService.update(String(req.params.id), req.body);
      return res.json({ success: true, data: lead });
    } catch (error) {
      next(error);
    }
  },
};
