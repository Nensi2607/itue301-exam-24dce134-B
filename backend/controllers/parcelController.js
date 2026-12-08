const crypto = require('crypto')
const Customer = require('../models/Customer')
const Hub = require('../models/Hub')
const Parcel = require('../models/Parcel')
const parcelEvents = require('../events/parcelEvents')

async function createParcel(req, res) {
  const { originHubId, originHub, destinationCity, weightKg, serviceType } = req.body

  if (!originHubId && (typeof originHub !== 'string' || !originHub.trim())) {
    return res.status(400).json({
      success: false,
      message: 'originHubId or originHub is required',
    })
  }

  const hub = originHubId
    ? await Hub.findById(originHubId)
    : await Hub.findOne({ name: originHub.trim() })

  if (!hub) {
    return res.status(400).json({ success: false, message: 'Origin hub does not exist' })
  }

  if (!hub.isOperational) {
    return res.status(400).json({ success: false, message: 'Origin hub is not operational' })
  }

  const charge = Math.round((50 + 20 * Number(weightKg)) * (serviceType === 'express' ? 1.5 : 1))
  const trackingId = `SP-${crypto.randomBytes(12).toString('hex').toUpperCase()}`
  const parcel = await Parcel.create({
    trackingId,
    customerId: req.user.id,
    originHubId: hub._id,
    destinationCity,
    weightKg,
    serviceType,
    charge,
    status: 'booked',
  })

  res.status(201).json({ success: true, parcel })

  setImmediate(async () => {
    try {
      const customer = await Customer.findById(req.user.id).select('email').lean()
      if (!customer?.email) {
        throw new Error('Customer email is unavailable')
      }

      parcelEvents.emit('parcel-booked', {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        customerEmail: customer.email,
      })
    } catch (error) {
      console.error(
        `[NOTIFY] unable to queue parcel notification for ${parcel.trackingId} (${error.name || 'Error'})`,
      )
    }
  })
}

async function listMyParcels(req, res) {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .populate('originHubId', 'name city')
    .sort({ createdAt: -1 })
    .lean()

  return res.status(200).json({ success: true, parcels })
}

async function cancelParcel(req, res) {
  const parcel = await Parcel.findById(req.params.id)

  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found' })
  }

  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only cancel your own parcels',
    })
  }

  if (parcel.status !== 'booked') {
    return res.status(400).json({
      success: false,
      message: 'Only booked parcels can be cancelled',
    })
  }

  parcel.status = 'cancelled'
  await parcel.save()

  return res.status(200).json({ success: true, parcel })
}

async function updateParcelStatus(req, res) {
  const nextStatus = {
    booked: 'in-transit',
    'in-transit': 'out-for-delivery',
    'out-for-delivery': 'delivered',
  }
  const { status } = req.body || {}

  if (!Object.values(nextStatus).includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'A parcel can only advance to its next delivery status',
    })
  }

  const parcel = await Parcel.findById(req.params.id)

  if (!parcel) {
    return res.status(404).json({ success: false, message: 'Parcel not found' })
  }

  if (nextStatus[parcel.status] !== status) {
    return res.status(400).json({
      success: false,
      message: 'A parcel can only advance to its next delivery status',
    })
  }

  parcel.status = status
  await parcel.save()

  return res.status(200).json({ success: true, parcel })
}

module.exports = { createParcel, listMyParcels, cancelParcel, updateParcelStatus }
