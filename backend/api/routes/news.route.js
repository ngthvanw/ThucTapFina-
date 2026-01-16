import express from 'express';
import multer from 'multer';
import path from 'path';
import { verifyToken, verifyAdmin } from '../middlewares/auth.middleware.js';
import {
  createNews,
  getAllNews,
  updateNews,
  deleteNews,
  getNewsDetailBySlug,
} from '../controllers/news.controller.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});

const upload = multer({ storage });

const uploadMultiple = upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'images', maxCount: 10 },
]);

router.get('/', getAllNews);
router.get('/slug/:slug', getNewsDetailBySlug);

router.post('/', verifyToken, verifyAdmin, uploadMultiple, createNews);
router.put('/:id', verifyToken, verifyAdmin, uploadMultiple, updateNews);
router.delete('/:id', verifyToken, verifyAdmin, deleteNews);

export default router;
