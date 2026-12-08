const parcelEvents = require('../events/parcelEvents')

let listenerRegistered = false

async function simulateSmsNotification(payload) {
  let trackingId = 'unknown'
  try {
    const { destinationCity, customerEmail } = payload || {}
    trackingId = payload?.trackingId || trackingId
    if (!trackingId || !destinationCity || !customerEmail) {
      throw new Error('Parcel notification payload is incomplete')
    }

    console.log(
      `[NOTIFY] start ${new Date().toISOString()} trackingId=${trackingId} destinationCity=${destinationCity} customerEmail=${customerEmail}`,
    )
    await new Promise((resolve) => setTimeout(resolve, 2000))
    console.log(`[NOTIFY] done ${new Date().toISOString()} trackingId=${trackingId}`)
  } catch (error) {
    console.error(
      `[NOTIFY] error ${new Date().toISOString()} trackingId=${trackingId}: ${error.message}`,
    )
  }
}

function registerNotificationListener() {
  if (listenerRegistered) {
    return
  }

  parcelEvents.on('parcel-booked', (payload) => {
    void simulateSmsNotification(payload)
  })
  listenerRegistered = true
}

module.exports = registerNotificationListener
