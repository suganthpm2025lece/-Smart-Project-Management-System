import { Router } from 'express'
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateProject,
} from '../controllers/projectController.js'
import authenticate from '../middleware/authenticate.js'

const router = Router()

router.use(authenticate)
router.route('/')
  .get(listProjects)
  .post(createProject)
router.route('/:projectId')
  .get(getProject)
  .patch(updateProject)
  .delete(deleteProject)

export default router
