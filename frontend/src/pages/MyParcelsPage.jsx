import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ParcelCard from '../components/ParcelCard'
import { apiRequest } from '../services/api'
import { useAuth } from '../context/useAuth'
import './MyParcelsPage.css'

function MyParcelsPage() {
  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const { token, logout } = useAuth()
  const selectedStatus = searchParams.get('status') || 'all'

  useEffect(() => {
    const controller = new AbortController()

    async function loadParcels() {
      setLoading(true)
      setError('')

      try {
        const response = await apiRequest('/parcels/my', {
          token,
          signal: controller.signal,
        })

        if (response.status === 401) {
          logout()
          return
        }

        if (!response.ok) {
          throw new Error('Unable to load parcels')
        }

        const responseData = await response.json()
        const parcelList = Array.isArray(responseData)
          ? responseData
          : responseData.parcels ?? responseData.data?.parcels ?? responseData.data

        if (!Array.isArray(parcelList)) {
          throw new Error('Invalid parcels response')
        }

        setParcels(parcelList)
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError('Unable to load your parcels. Please try again.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadParcels()
    return () => controller.abort()
  }, [token, logout])

  async function cancelParcel(trackingId) {
    const parcelToCancel = parcels.find((parcel) => parcel.trackingId === trackingId)
    const parcelId = parcelToCancel?._id

    if (!parcelId) {
      setError('Unable to cancel this parcel. Please try again.')
      return
    }

    setError('')

    try {
      const response = await apiRequest(`/parcels/${parcelId}/cancel`, {
        method: 'PATCH',
        token,
      })

      if (response.status === 401) {
        logout()
        return
      }

      if (!response.ok) {
        throw new Error('Unable to cancel parcel')
      }

      const responseData = await response.json()
      const updatedParcel = responseData.parcel
        ?? responseData.data?.parcel
        ?? responseData.data
        ?? responseData

      if (!updatedParcel || typeof updatedParcel !== 'object') {
        throw new Error('Invalid cancellation response')
      }

      setParcels((currentParcels) =>
        currentParcels.map((parcel) =>
          parcel._id === parcelId ? { ...parcel, ...updatedParcel } : parcel,
        ),
      )
    } catch {
      setError('Unable to cancel this parcel. Please try again.')
    }
  }

  const filteredParcels = parcels.filter((parcel) =>
    selectedStatus === 'all' || parcel.status === selectedStatus,
  )

  return (
    <section className="parcels-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR DELIVERY DESK</span>
          <h1>My parcels</h1>
          <p>All your deliveries, together in one place.</p>
        </div>
        <div className="parcel-count"><strong>{filteredParcels.length}</strong><span>parcels<br />shown</span></div>
      </div>

      <div className="parcel-filter">
        <label htmlFor="parcel-status-filter">Filter by status</label>
        <select
          id="parcel-status-filter"
          onChange={(event) => {
            const nextParams = new URLSearchParams(searchParams)
            if (event.target.value === 'all') {
              nextParams.delete('status')
            } else {
              nextParams.set('status', event.target.value)
            }
            setSearchParams(nextParams)
          }}
          value={selectedStatus}
        >
          <option value="all">All</option>
          <option value="booked">booked</option>
          <option value="in-transit">in-transit</option>
          <option value="out-for-delivery">out-for-delivery</option>
          <option value="delivered">delivered</option>
          <option value="cancelled">cancelled</option>
        </select>
      </div>

      {loading && <p className="parcels-message" role="status">Loading your parcels…</p>}
      {error && <p className="parcels-error" role="alert">{error}</p>}
      {!loading && !error && filteredParcels.length === 0 && (
        <p className="parcels-message">No parcels found for this status.</p>
      )}
      {!loading && filteredParcels.length > 0 && (
        <div className="parcels-list">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={cancelParcel}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default MyParcelsPage
