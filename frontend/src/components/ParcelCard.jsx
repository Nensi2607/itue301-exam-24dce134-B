import './ParcelCard.css'

function ParcelCard({
  _id,
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusLabel = status.replaceAll('-', ' ')

  return (
    <article className="parcel-card">
      <div className="parcel-card-top">
        <div>
          <span className="parcel-label">Tracking ID</span>
          <h3>{trackingId}</h3>
        </div>
        <span className={`status-badge status-${status}`}>{statusLabel}</span>
      </div>

      <div className="parcel-details">
        <div>
          <span className="parcel-label">Destination</span>
          <strong>{destinationCity}</strong>
        </div>
        <div>
          <span className="parcel-label">Weight</span>
          <strong>{weightKg} kg</strong>
        </div>
        <div>
          <span className="parcel-label">Service</span>
          <strong className="service-value">
            {serviceType}
            {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          </strong>
        </div>
        <div>
          <span className="parcel-label">Charge</span>
          <strong>₹{charge}</strong>
        </div>
      </div>

      {status === 'booked' && (
        <button
          className="cancel-button"
          onClick={() => onCancel(trackingId, _id)}
          type="button"
        >
          Cancel parcel
        </button>
      )}
    </article>
  )
}

export default ParcelCard
