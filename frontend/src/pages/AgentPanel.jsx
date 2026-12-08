import './AgentPanel.css'

const deliveryQueue = [
  { id: 'SP-2026-10482', city: 'Vadodara', customer: 'Meera Shah', status: 'In transit', time: '10:30 AM' },
  { id: 'SP-2026-10459', city: 'Ahmedabad', customer: 'Dev Mehta', status: 'Out for delivery', time: '11:15 AM' },
  { id: 'SP-2026-10431', city: 'Surat', customer: 'Riya Desai', status: 'Ready for pickup', time: '12:00 PM' },
]

function AgentPanel() {
  return (
    <section className="agent-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">SWIFTPARCEL OPERATIONS</span>
          <h1>Agent panel</h1>
          <p>Good morning. Here&apos;s a quick look at today&apos;s delivery queue.</p>
        </div>
        <span className="shift-pill"><span /> On shift</span>
      </div>

      <div className="agent-stats">
        <article className="stat-card"><span>Assigned today</span><strong>12</strong><small>Across your local route</small></article>
        <article className="stat-card"><span>Completed</span><strong>08</strong><small>Looking good so far</small></article>
        <article className="stat-card"><span>Still in progress</span><strong>04</strong><small>Keep the momentum</small></article>
      </div>

      <section className="queue-card">
        <div className="queue-heading">
          <div><h2>Today&apos;s delivery queue</h2><p>Example assignments for the agent view.</p></div>
          <span className="queue-date">TUESDAY · 08 DEC</span>
        </div>
        <div className="queue-table-wrap">
          <table>
            <thead><tr><th>Tracking ID</th><th>Destination</th><th>Customer</th><th>Status</th><th>Window</th></tr></thead>
            <tbody>
              {deliveryQueue.map((parcel) => (
                <tr key={parcel.id}>
                  <td className="tracking-cell">{parcel.id}</td>
                  <td>{parcel.city}</td>
                  <td>{parcel.customer}</td>
                  <td><span className="queue-status">{parcel.status}</span></td>
                  <td>{parcel.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  )
}

export default AgentPanel
