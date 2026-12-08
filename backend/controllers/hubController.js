const Hub = require('../models/Hub')
const hubsCache = require('../config/cache')

async function listHubs(req, res) {
  const cachedHubs = hubsCache.get('hubs:all')
  if (cachedHubs !== undefined) {
    res.set('X-Cache', 'HIT')
    return res.status(200).json({ success: true, hubs: cachedHubs })
  }

  const hubs = await Hub.find().sort({ city: 1, name: 1 }).lean()
  hubsCache.set('hubs:all', hubs)
  res.set('X-Cache', 'MISS')
  return res.status(200).json({ success: true, hubs })
}

async function updateHub(req, res) {
  const allowedFields = ['name', 'city', 'pincode', 'isOperational']
  const updates = {}

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) {
      updates[field] = req.body[field]
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Provide at least one hub field to update',
    })
  }

  const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  })

  if (!hub) {
    return res.status(404).json({ success: false, message: 'Hub not found' })
  }

  hubsCache.del('hubs:all')
  return res.status(200).json({ success: true, hub })
}

module.exports = { listHubs, updateHub }
