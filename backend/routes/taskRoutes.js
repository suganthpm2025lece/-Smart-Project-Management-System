import { Router } from 'express'
import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
} from '../controllers/taskController.js'
import authenticate from '../middleware/authenticate.js'

const router = Router()

router.use(authenticate)
router.route('/')
  .get(listTasks)
  .post(createTask)
router.route('/:taskId')
  .get(getTask)
  .patch(updateTask)
  .delete(deleteTask)

export default router
