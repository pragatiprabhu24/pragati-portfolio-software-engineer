import { Router } from 'express';
import multer from 'multer';
import crypto from 'node:crypto';
import { requireAuth } from '../middleware/requireAuth.js';
import { AppError } from '../utils/AppError.js';

// SVG is deliberately excluded: unlike raster formats, an SVG file can embed
// a <script> that executes when the file is opened directly (e.g. via
// express.static), so allowing it back in would reopen the same stored-XSS
// class of bug this map is here to close. If SVG support is ever needed,
// it must go through server-side sanitization (e.g. DOMPurify) first, not
// just an extension/MIME allowlist.
const MIME_TO_EXTENSION: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

const ALLOWED_MIME_TYPES = new Set(Object.keys(MIME_TO_EXTENSION));

function buildUpload(uploadDir: string) {
  const storage = multer.diskStorage({
    destination: uploadDir,
    filename: (_req, file, cb) => {
      // The saved extension is derived solely from the already-validated
      // mimetype, never from the attacker-controlled `originalname` — this
      // is what prevents a request declaring `Content-Type: image/png` with
      // a `.html`-suffixed filename from being saved (and served back) as HTML.
      const ext = MIME_TO_EXTENSION[file.mimetype] ?? '';
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  });

  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
        cb(new AppError(400, 'Only PNG, JPEG, or WebP images are allowed'));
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
