import { Router } from 'express'
import mongoose from 'mongoose'
import authRoutes from '../routes/authRoutes.js'
import projectRoutes from '../routes/projectRoutes.js'
import reportRoutes from '../routes/reportRoutes.js'
import taskRoutes from '../routes/taskRoutes.js'
import teamRoutes from '../routes/teamRoutes.js'

const router = Router()

router.get('/health', (_request, response) => {
  const databaseConnected = mongoose.connection.readyState === 1
  response.json({
    status: databaseConnected ? 'ok' : 'degraded',
    database: databaseConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  })
})

router.use('/auth', authRoutes)
router.use('/projects', projectRoutes)
router.use('/tasks', taskRoutes)
router.use('/team', teamRoutes)
router.use('/reports', reportRoutes)

export default router
