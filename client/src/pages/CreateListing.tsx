import { useEffect, useState } from 'react'
import { api, type Answer, type Doubt, type User } from '../api/client'

export default function CreateListing() {
  const rawUser = localStorage.getItem('skillswap_user')
  const currentUser = rawUser ? JSON.parse(rawUser) as { role?: string } : null
  const [reportedDoubts, setReportedDoubts] = useState<Doubt[]>([])
  const [reportedAnswers, setReportedAnswers] = useState<Answer[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')

  async function load() {
    try {
      const [doubts, answers, usersData] = await Promise.all([api.reportedDoubts(), api.reportedAnswers(), api.listUsers(query || undefined)])
      setReportedDoubts(doubts)
      setReportedAnswers(answers)
      setUsers(usersData)
      setError('')
    } catch (e) {
      const message = (e as Error).message
      if (message.includes('403')) {
        setError('Admin access required. Login with admin@skillswap.com / admin123 and open Moderation again.')
      } else {
        setError(message)
      }
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <section>
      <h2>Moderation Dashboard</h2>
      <p>Review reported content and keep the platform safe and focused on learning.</p>
      {currentUser?.role !== 'ADMIN' && <p className="error-box">You are currently not logged in as ADMIN. Some actions will be blocked.</p>}
      {error && <p className="error-box">{error}</p>}

      <div className="card">
        <h3>User Management</h3>
        <div className="row">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search users by name or email" />
          <button type="button" onClick={load}>Search</button>
        </div>
        <div className="stack">
          {users.map((u) => (
            <article key={u.id} className="doubt-card">
              <h4>{u.name}</h4>
              <small>{u.email} · Role: {u.role} · Status: {u.active === false ? 'Inactive' : 'Active'}</small>
              <div className="row">
                <select defaultValue={u.role} onChange={async (e) => { await api.setUserRole(u.id, e.target.value); await load() }}>
                  <option value="STUDENT">STUDENT</option>
                  <option value="MENTOR">MENTOR</option>
                  <option value="MODERATOR">MODERATOR</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
                <button type="button" onClick={async () => { await api.setUserActive(u.id, u.active === false); await load() }}>
                  {u.active === false ? 'Activate' : 'Deactivate'}
                </button>
                <button type="button" onClick={async () => { await api.deleteUser(u.id); await load() }}>Delete User</button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Reported Doubts</h3>
        <div className="stack">
          {reportedDoubts.map((d) => (
            <article key={d.id} className="doubt-card">
              <h4>{d.title}</h4>
              <p>{d.body}</p>
              <small>Reports: {d.reportCount ?? 0} · Reason: {d.reportReason ?? 'N/A'}</small>
              <div className="row">
                <button type="button" onClick={async () => { await api.clearDoubtReport(d.id); await load() }}>Clear Report</button>
                <button type="button" onClick={async () => { await api.deleteDoubt(d.id); await load() }}>Delete Doubt</button>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="card">
        <h3>Reported Answers</h3>
        <div className="stack">
          {reportedAnswers.map((a) => (
            <article key={a.id} className="answer-card">
              <p>{a.body ?? 'Video-only answer'}</p>
              <small>Reports: {a.reportCount ?? 0} · Author: {a.authorName}</small>
              <div className="row">
                <button type="button" onClick={async () => { await api.clearAnswerReport(a.id); await load() }}>Clear Report</button>
                <button type="button" onClick={async () => { await api.deleteAnswer(a.id); await load() }}>Delete Answer</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
