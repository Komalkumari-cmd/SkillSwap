import { useEffect, useMemo, useState } from 'react'
import { api, type AssistanceRequest } from '../api/client'

export default function Messages() {
  const rawUser = localStorage.getItem('skillswap_user')
  const user = rawUser ? JSON.parse(rawUser) as { id: number; name: string } : null
  const helperId = useMemo(() => user?.id ?? 2, [user?.id])

  const [requests, setRequests] = useState<AssistanceRequest[]>([])
  const [availabilityDrafts, setAvailabilityDrafts] = useState<Record<number, string>>({})
  const [error, setError] = useState('')

  async function loadRequests() {
    try {
      const data = await api.listAssistanceByHelper(helperId)
      setRequests(data)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [helperId])

  return (
    <section>
      <h2>1-on-1 Assistance</h2>
      <p>Coordinate informal help requests from doubt threads.</p>
      {error && <p className="error-box">{error}</p>}
      <div className="stack">
        {requests.map((req) => (
          <article key={req.id} className="card">
            <h3>Doubt #{req.doubtId}</h3>
            <p>{req.message}</p>
            <small>From: {req.requesterName} · Availability: {req.availability ?? 'N/A'} · Helper availability: {req.helperAvailability ?? 'Not provided'} · Status: {req.status}</small>
            <input
              value={availabilityDrafts[req.id] ?? ''}
              onChange={(e) => setAvailabilityDrafts((prev) => ({ ...prev, [req.id]: e.target.value }))}
              placeholder="Your availability (for response)"
            />
            <div className="row">
              <button type="button" onClick={async () => { await api.respondAssistance(req.id, helperId, 'ACCEPTED', availabilityDrafts[req.id]); await loadRequests() }}>Accept</button>
              <button type="button" onClick={async () => { await api.respondAssistance(req.id, helperId, 'IN_PROGRESS', availabilityDrafts[req.id]); await loadRequests() }}>Start Help</button>
              <button type="button" onClick={async () => { await api.respondAssistance(req.id, helperId, 'COMPLETED', availabilityDrafts[req.id]); await loadRequests() }}>Complete</button>
              <button type="button" onClick={async () => { await api.respondAssistance(req.id, helperId, 'DECLINED', availabilityDrafts[req.id]); await loadRequests() }}>Decline</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
