import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { requireAuth } from '../middleware/requireAuth.js';
import { AppError } from '../utils/AppError.js';

const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']);

function buildUpload(uploadDir: string) {
  const storage = multer.diskStorage({
    destination: uploadDir,
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  });

  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
        cb(new AppError(400, 'Only PNG, JPEG, WebP, or SVG images are allowed'));
        return;
      }
      cb(null, true);
    },
  });
}

export function createUploadsRouter(uploadDir: string) {
  const router = Router();
  const upload = buildUpload(uploadDir);

  router.post('/', requireAuth, (req, res, next) => {
    upload.single('file')(req, res, (err) => {
      if (err) {
        next(err instanceof AppError ? err : new AppError(400, 'Upload failed'));
        return;
      }
      if (!req.file) {
        next(new AppError(400, 'No file provided'));
        return;
      }
      res.status(201).json({ url: `/uploads/${req.file.filename}` });
    });
  });

  return router;
}
