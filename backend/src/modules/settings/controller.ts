import { Request, Response, NextFunction } from "express";
import { settingsService } from "./service";

export const settingsController = {
  async get(_req: Request, res: Response, next: NextFunction) {
    try {
      const settings = await settingsService.get();
      return res.json({ success: true, data: settings });
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const settings = await settingsService.update(req.body);
      return res.json({ success: true, data: settings });
    } catch (error) {
      next(error);
    }
  },
};
