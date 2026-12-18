import express from 'express';
import {
  listFolders,
  createFolder,
  deleteFolder,
} from '../controllers/folderController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(listFolders)
  .post(createFolder);

router.delete('/:id', deleteFolder);

export default router;
