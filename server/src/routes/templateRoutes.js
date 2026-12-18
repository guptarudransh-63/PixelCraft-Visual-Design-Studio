import express from 'express';
import {
  listTemplates,
  getTemplateById,
  useTemplate,
} from '../controllers/templateController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', listTemplates);
router.get('/:id', getTemplateById);
router.post('/:id/use', protect, useTemplate);

export default router;
