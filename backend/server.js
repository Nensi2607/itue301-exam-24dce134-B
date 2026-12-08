const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '.env') })

const cors = require('cors')
const express = require('express')
const connectDB = require('./config/db')
const registerNotificationListener = require('./listeners/notificationListener')
const authRoutes = require('./routes/authRoutes')
const hubRoutes = require('./routes/hubRoutes')
const parcelRoutes = require('./routes/parcelRoutes')
const requestLogger = require('./middleware/requestLogger')

const app = express()

app.use(requestLogger)
app.use(cors())
app.use(express.json())

app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/hubs', hubRoutes)
app.use('/api/v1/parcels', parcelRoutes)

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  })
})

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A record with this value already exists',
    })
  }

  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors || {}).map((validationError) => validationError.message)

    return res.status(400).json({
      success: false,
      message: messages.length ? messages.join('; ') : error.message,
    })
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid resource identifier',
    })
  }

  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request body',
    })
  }

  const statusCode = error.statusCode || 500
  const message = statusCode < 500 ? error.message : 'Internal server error'

  if (statusCode >= 500) {
    console.error('Unhandled API error')
  }

  return res.status(statusCode).json({
    success: false,
    message,
  })
})

async function startServer() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required')
  }

  await connectDB()
  registerNotificationListener()

  const port = Number(process.env.PORT) || 5000
  return app.listen(port, () => {
    console.log(`SwiftParcel API listening on port ${port}`)
  })
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error(`Failed to start SwiftParcel API: ${error.message}`)
    process.exitCode = 1
  })
}

module.exports = { app, startServer }