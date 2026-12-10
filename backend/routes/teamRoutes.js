import { Router } from 'express'
import {
  createTeamMember,
  deleteTeamMember,
  listTeamMembers,
  updateTeamMember,
} from '../controllers/teamController.js'
import authenticate from '../middleware/authenticate.js'

const router = Router()

router.use(authenticate)
router.route('/')
  .get(listTeamMembers)
  .post(createTeamMember)
router.route('/:memberId')
  .patch(updateTeamMember)
  .delete(deleteTeamMember)

export default router
