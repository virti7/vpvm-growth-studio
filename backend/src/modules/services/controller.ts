import { Request, Response, NextFunction } from "express";
import { serviceService } from "./service";

export const serviceController = {
  async findAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const services = await serviceService.findAll();
      return res.json({ success: true, data: services });
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const service = await serviceService.create(req.body);
      return res.status(201).json({ success: true, data: service });
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const service = await serviceService.update(String(req.params.id), req.body);
      return res.json({ success: true, data: service });
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await serviceService.delete(String(req.params.id));
      return res.json({ success: true, data: { message: "Service deleted" } });
    } catch (error) {
      next(error);
    }
  },
};
