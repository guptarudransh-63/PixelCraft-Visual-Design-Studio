import express from 'express';
import {
  uploadAsset,
  listAssets,
  deleteAsset,
} from '../controllers/assetController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(listAssets)
  .post(upload.single('file'), uploadAsset);

router.delete('/:id', deleteAsset);

export default router;
