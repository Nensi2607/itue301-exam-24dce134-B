import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { apiRequest } from '../services/api'
import './BookParcelPage.css'

function BookParcelPage() {
  const [hubs, setHubs] = useState([])
  const [originHubId, setOriginHubId] = useState('')
  const [hubsLoading, setHubsLoading] = useState(true)
  const [hubsError, setHubsError] = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [weightKg, setWeightKg] = useState('1')
  const [serviceType, setServiceType] = useState('standard')
  const [booking, setBooking] = useState(false)
  const [bookingError, setBookingError] = useState('')
  const [trackingId, setTrackingId] = useState('')
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const controller = new AbortController()

    async function loadHubs() {
      setHubsLoading(true)
      setHubsError('')

      try {
        const response = await apiRequest('/hubs', { signal: controller.signal })

        if (response.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }

        const responseData = await response.json()
        if (!response.ok) {
          throw new Error(responseData.message || 'Unable to load hubs.')
        }

        const availableHubs = responseData.hubs ?? responseData.data?.hubs ?? responseData.data
        if (!Array.isArray(availableHubs)) {
          throw new Error('The server returned an invalid hubs response.')
        }

        const operationalHubs = availableHubs.filter((hub) => hub.isOperational)
        setHubs(operationalHubs)
        setOriginHubId(operationalHubs[0]?._id || '')
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setHubsError(requestError.message || 'Unable to load hubs.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setHubsLoading(false)
        }
      }
    }

    loadHubs()
    return () => controller.abort()
  }, [logout, navigate])

  const estimatedCharge = Math.round((50 + 20 * Number(weightKg)) * (serviceType === "express" ? 1.5 : 1))

  async function handleSubmit(event) {
    event.preventDefault()
    setBooking(true)
    setBookingError('')
    setTrackingId('')

    try {
      const response = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        }),
      })

      if (response.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }

      const responseData = await response.json()
      if (!response.ok) {
        throw new Error(responseData.message || 'Unable to book your parcel. Please try again.')
      }

      const createdParcel = responseData.parcel
        ?? responseData.data?.parcel
        ?? responseData.data
        ?? responseData

      if (!createdParcel.trackingId) {
        throw new Error('The server did not return a tracking ID.')
      }

      setTrackingId(createdParcel.trackingId)
    } catch (requestError) {
      setBookingError(requestError.message || 'Unable to book your parcel. Please try again.')
    } finally {
      setBooking(false)
    }
  }

  return (
    <section className="booking-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">SEND SOMETHING GOOD</span>
          <h1>Book a parcel</h1>
          <p>Tell us where it&apos;s going. We&apos;ll take care of the rest.</p>
        </div>
        <div className="heading-stamp" aria-hidden="true">✦<span>swift<br />delivery</span></div>
      </div>

      <div className="booking-layout">
        <form className="booking-card" onSubmit={handleSubmit}>
          <div className="form-section-title">
            <span className="step-number">01</span>
            <div><h2>Parcel journey</h2><p>Choose your pickup point and destination.</p></div>
          </div>

          <label htmlFor="origin-hub">Origin hub</label>
          <select
            disabled={hubsLoading || hubs.length === 0}
            id="origin-hub"
            onChange={(event) => setOriginHubId(event.target.value)}
            required
            value={originHubId}
          >
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id}>{hub.name} — {hub.city}</option>
            ))}
          </select>
          {hubsLoading && <p className="booking-hub-message" role="status">Loading available hubs…</p>}
          {hubsError && <p className="booking-error" role="alert">{hubsError}</p>}
          {!hubsLoading && !hubsError && hubs.length === 0 && (
            <p className="booking-error" role="alert">No operational hubs are available right now.</p>
          )}

          <label htmlFor="destination-city">Destination city</label>
          <input
            id="destination-city"
            onChange={(event) => { setDestinationCity(event.target.value); setTrackingId('') }}
            placeholder="Where should we deliver?"
            required
            value={destinationCity}
          />

          <div className="form-row">
            <div>
              <label htmlFor="weight-kg">Weight in kg</label>
              <input
                id="weight-kg"
                max="30"
                min="0.1"
                onChange={(event) => { setWeightKg(event.target.value); setTrackingId('') }}
                required
                step="0.1"
                type="number"
                value={weightKg}
              />
            </div>
            <div>
              <label htmlFor="service-type">Service type</label>
              <select
                id="service-type"
                onChange={(event) => { setServiceType(event.target.value); setTrackingId('') }}
                value={serviceType}
              >
                <option value="standard">Standard</option>
                <option value="express">Express</option>
              </select>
            </div>
          </div>

          <button
            className="primary-button booking-submit"
            disabled={booking || hubsLoading || hubs.length === 0}
            type="submit"
          >
            {booking ? 'Booking…' : 'Confirm booking'} <span aria-hidden="true">→</span>
          </button>
          {bookingError && <p className="booking-error" role="alert">{bookingError}</p>}
          {trackingId && (
            <p className="booking-success" role="status">
              Parcel booked successfully. Tracking ID: <strong>{trackingId}</strong>
            </p>
          )}
        </form>

        <aside className="estimate-card">
          <span className="eyebrow light-eyebrow">YOUR ESTIMATE</span>
          <div className="estimate-icon" aria-hidden="true">₹</div>
          <p className="estimate-caption">Estimated delivery charge</p>
          <p className="estimate-amount">₹{estimatedCharge}</p>
          <div className="estimate-divider" />
          <div className="estimate-summary">
            <span>{serviceType === 'express' ? 'Express service' : 'Standard service'}</span>
            <span>{weightKg || '0'} kg</span>
          </div>
          <p className="estimate-footnote">Your estimate updates as you change the parcel details.</p>
        </aside>
      </div>
    </section>
  )
}

export default BookParcelPage
