import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import apiRoutes from './api/index.js'
import connectDatabase from './config/db.js'
import errorHandler from './middleware/errorHandler.js'
import notFound from './middleware/notFound.js'

const app = express()
const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)
const allowedOrigins = [
  ...new Set([
    ...configuredOrigins,
    'https://smart-project-management-system-chi.vercel.app',
  ]),
]

app.disable('x-powered-by')
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true)
      return
    }

    callback(new Error('Origin is not allowed by CORS'))
  },
}))
app.use(express.json({ limit: '1mb' }))
app.use('/api', apiRoutes)
app.use(notFound)
app.use(errorHandler)

const port = Number(process.env.PORT || 5000)

async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
    throw new Error('JWT_SECRET must be set to at least 16 characters')
  }

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid TCP port')
  }

  await connectDatabase()

  app.listen(port, () => {
    console.log(`Backend listening on http://localhost:${port}`)
  })
}

startServer().catch(async (error) => {
  console.error(`Backend startup failed: ${error.message}`)
  process.exitCode = 1
})
