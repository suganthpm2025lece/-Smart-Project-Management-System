import { Router } from 'express'
import { getNotifications, getReportsSummary } from '../controllers/reportController.js'
import authenticate from '../middleware/authenticate.js'

const router = Router()

router.use(authenticate)
router.get('/summary', getReportsSummary)
router.get('/notifications', getNotifications)

export default router
