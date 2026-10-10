import { Request, Response, NextFunction } from "express";
import { testimonialService } from "./service";

export const testimonialController = {
  async findAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const testimonials = await testimonialService.findAll();
      return res.json({ success: true, data: testimonials });
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const testimonial = await testimonialService.create(req.body);
      return res.status(201).json({ success: true, data: testimonial });
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const testimonial = await testimonialService.update(String(req.params.id), req.body);
      return res.json({ success: true, data: testimonial });
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await testimonialService.delete(String(req.params.id));
      return res.json({ success: true, data: { message: "Testimonial deleted" } });
    } catch (error) {
      next(error);
    }
  },
};
