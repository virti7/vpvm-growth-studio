import { Request, Response, NextFunction } from "express";
import { uploadService } from "./service";

export const uploadController = {
  async upload(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "No file uploaded",
        });
      }

      const result = await uploadService.uploadImage(req.file, req.body?.folder);
      return res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },
};
