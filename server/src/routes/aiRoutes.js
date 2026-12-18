import express from 'express';
import {
  generateTextSuggestions,
  getResizePresets,
} from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/text-suggestions', generateTextSuggestions);
router.get('/resize-presets', getResizePresets);

export default router;
