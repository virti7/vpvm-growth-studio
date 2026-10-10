import { Request, Response, NextFunction } from "express";
import { projectService } from "./service";

export const projectController = {
  async findAll(_req: Request, res: Response, next: NextFunction) {
    try {
      const projects = await projectService.findAll();
      return res.json({ success: true, data: projects });
    } catch (error) {
      next(error);
    }
  },

  async findBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await projectService.findBySlug(String(req.params.slug));
      return res.json({ success: true, data: project });
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await projectService.create(req.body);
      return res.status(201).json({ success: true, data: project });
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await projectService.update(String(req.params.id), req.body);
      return res.json({ success: true, data: project });
    } catch (error) {
      next(error);
    }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await projectService.delete(String(req.params.id));
      return res.json({ success: true, data: { message: "Project deleted" } });
    } catch (error) {
      next(error);
    }
  },
};
