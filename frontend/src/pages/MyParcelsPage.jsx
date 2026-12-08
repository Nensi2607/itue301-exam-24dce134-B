import { useState } from 'react'
import ParcelCard from '../components/ParcelCard'
import './MyParcelsPage.css'

const initialParcels = [
  {
    trackingId: 'SP-2026-10482',
    destinationCity: 'Vadodara',
    weightKg: 2.4,
    serviceType: 'express',
    status: 'in-transit',
    charge: 147,
  },
  {
    trackingId: 'SP-2026-10476',
    destinationCity: 'Surat',
    weightKg: 1.2,
    serviceType: 'standard',
    status: 'booked',
    charge: 74,
  },
  {
    trackingId: 'SP-2026-10391',
    destinationCity: 'Rajkot',
    weightKg: 3,
    serviceType: 'standard',
    status: 'delivered',
    charge: 110,
  },
  {
    trackingId: 'SP-2026-10388',
    destinationCity: 'Mumbai',
    weightKg: 4.5,
    serviceType: 'express',
    status: 'out-for-delivery',
    charge: 210,
  },
  {
    trackingId: 'SP-2026-10352',
    destinationCity: 'Gandhinagar',
    weightKg: 0.8,
    serviceType: 'standard',
    status: 'cancelled',
    charge: 66,
  },
]

function MyParcelsPage() {
  const [parcels, setParcels] = useState(initialParcels)

  function cancelParcel(trackingId) {
    setParcels((currentParcels) =>
      currentParcels.map((parcel) =>
        parcel.trackingId === trackingId ? { ...parcel, status: 'cancelled' } : parcel,
      ),
    )
  }

  return (
    <section className="parcels-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR DELIVERY DESK</span>
          <h1>My parcels</h1>
          <p>All your deliveries, together in one place.</p>
        </div>
        <div className="parcel-count"><strong>{parcels.length}</strong><span>parcels<br />on your list</span></div>
      </div>

      <div className="parcels-list">
        {parcels.map((parcel) => (
          <ParcelCard key={parcel.trackingId} {...parcel} onCancel={cancelParcel} />
        ))}
      </div>
      <p className="sample-note">Sample parcel details for the practical demonstration.</p>
    </section>
  )
}

export default MyParcelsPage
