const mongoose = require('mongoose')

function sanitizeMongoErrorMessage(message, mongoUri) {
  let safeMessage = String(message || 'Unknown MongoDB error')

  if (mongoUri) {
    safeMessage = safeMessage.split(mongoUri).join('[REDACTED_MONGODB_URI]')

    const credentials = mongoUri.match(/^mongodb(?:\+srv)?:\/\/([^/@]+)@/i)
    if (credentials) {
      const passwordSeparator = credentials[1].indexOf(':')
      if (passwordSeparator !== -1) {
        const encodedPassword = credentials[1].slice(passwordSeparator + 1)
        const passwords = [encodedPassword]

        try {
          passwords.push(decodeURIComponent(encodedPassword))
        } catch {
          // Keep the encoded password redaction if the URI encoding is malformed.
        }

        for (const password of passwords) {
          if (password) {
            safeMessage = safeMessage.split(password).join('[REDACTED]')
          }
        }
      }
    }
  }

  return safeMessage.replace(
    /mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi,
    '[REDACTED_MONGODB_URI]',
  )
}

function logMongoError(context, error, mongoUri) {
  const errorName = error && error.name ? error.name : 'Error'
  const errorMessage = sanitizeMongoErrorMessage(error && error.message, mongoUri)
  console.error(`${context} (${errorName}): ${errorMessage}`)
}

async function connectDB() {
  const { MONGO_URI } = process.env

  if (!MONGO_URI) {
    throw new Error('MONGO_URI is required')
  }

  try {
    await mongoose.connect(MONGO_URI, { dbName: 'swiftparcel' })
    mongoose.connection.on('error', (error) => {
      logMongoError('MongoDB connection error', error, MONGO_URI)
    })
    console.log('MongoDB connected')
  } catch (error) {
    logMongoError('MongoDB connection failed', error, MONGO_URI)
    throw new Error('Unable to connect to MongoDB')
  }
}

module.exports = connectDB
