import { Request, Response, NextFunction } from "express";
import { authService } from "./service";
import { AuthRequest } from "../../middleware/auth";

export const authController = {
  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      return res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  },

  async me(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await authService.getMe(req.user!.id);
      return res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  },
};
