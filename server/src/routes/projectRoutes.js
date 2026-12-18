import express from 'express';
import {
  listProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  duplicateProject,
  toggleFavorite,
} from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // All project routes are protected

router.route('/')
  .get(listProjects)
  .post(createProject);

router.route('/:id')
  .get(getProjectById)
  .put(updateProject)
  .delete(deleteProject);

router.post('/:id/duplicate', duplicateProject);
router.patch('/:id/favorite', toggleFavorite);

export default router;
