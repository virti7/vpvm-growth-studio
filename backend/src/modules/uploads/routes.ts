import { Router } from "express";
import multer from "multer";
import { uploadController } from "./controller";
import { validate } from "../../middleware/validate";
import { authMiddleware } from "../../middleware/auth";
import { adminMiddleware } from "../../middleware/admin";
import { badRequest } from "../../utils/httpError";
import { uploadSchema } from "./schema";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(badRequest("Only image files are allowed"));
    }
  },
});

router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  validate(uploadSchema),
  uploadController.upload
);

export default router;
