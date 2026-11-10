import { Router } from 'express';
import multer from 'multer';
import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { requireAuth } from '../middleware/requireAuth.js';
import { AppError } from '../utils/AppError.js';
import type { Database } from '../db/client.js';
import { uploads } from '../db/schema.js';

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

// Files are buffered in memory and written to the database (see the
// `uploads` table in schema.ts for why not disk). The 5MB limit below bounds
// the buffer size.
function buildUpload() {
  return multer({
    storage: multer.memoryStorage(),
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

export function createUploadsRouter(db: Database) {
  const router = Router();
  const upload = buildUpload();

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
      const file = req.file;
      // The saved extension is derived solely from the already-validated
      // mimetype, never from the attacker-controlled `originalname` — this
      // is what prevents a request declaring `Content-Type: image/png` with
      // a `.html`-suffixed filename from being saved (and served back) as HTML.
      const ext = MIME_TO_EXTENSION[file.mimetype] ?? '';
      const filename = `${crypto.randomUUID()}${ext}`;
      db.insert(uploads)
        .values({ filename, mimeType: file.mimetype, data: file.buffer.toString('base64') })
        .then(() => res.status(201).json({ url: `/uploads/${filename}` }))
        .catch(next);
    });
  });

  return router;
}

// Public, unauthenticated: serves uploaded images at /uploads/<filename>.
export function createServeUploadsRouter(db: Database) {
  const router = Router();

  router.get('/:filename', async (req, res, next) => {
    try {
      const [row] = await db.select().from(uploads).where(eq(uploads.filename, req.params.filename)).limit(1);
      if (!row) {
        next(new AppError(404, 'Not found'));
        return;
      }
      res.setHeader('Content-Type', row.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Disposition', 'inline');
      // Filenames are random UUIDs and never reused, so the bytes behind a
      // URL can never change — safe to cache forever.
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(Buffer.from(row.data, 'base64'));
    } catch (err) {
      next(err);
    }
  });

  return router;
}
