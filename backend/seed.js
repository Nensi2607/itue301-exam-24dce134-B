const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '.env') })

const mongoose = require('mongoose')
const connectDB = require('./config/db')
const Hub = require('./models/Hub')

const hubs = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
  { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: false },
]

async function seedHubs() {
  await connectDB()

  try {
    for (const hub of hubs) {
      await Hub.updateOne({ name: hub.name }, { $set: hub }, { upsert: true })
    }

    console.log(`Seeded ${hubs.length} hubs in swiftparcel`)
  } finally {
    await mongoose.disconnect()
  }
}

if (require.main === module) {
  seedHubs().catch((error) => {
    console.error(`Hub seeding failed: ${error.message}`)
    process.exitCode = 1
  })
}

module.exports = seedHubs
