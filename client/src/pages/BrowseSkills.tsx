import { useEffect, useMemo, useState } from 'react'
import { api, type Doubt } from '../api/client'

export default function BrowseSkills() {
  const rawUser = localStorage.getItem('skillswap_user')
  const user = rawUser ? JSON.parse(rawUser) as { id: number; name: string } : null
  const viewerId = useMemo(() => user?.id ?? 2, [user?.id])

  const [feed, setFeed] = useState<Doubt[]>([])
  const [drafts, setDrafts] = useState<Record<number, string>>({})
  const [videoFiles, setVideoFiles] = useState<Record<number, File | null>>({})
  const [error, setError] = useState('')

  async function loadFeed() {
    try {
      const data = await api.listDoubts({ contributionUserId: viewerId })
      setFeed(data)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  useEffect(() => {
    loadFeed()
  }, [viewerId])

  async function submitContribution(doubtId: number) {
    const body = drafts[doubtId]
    if (!body?.trim()) return
    try {
      await api.createAnswer({ doubtId, body }, viewerId)
      setDrafts((prev) => ({ ...prev, [doubtId]: '' }))
      await api.updateDoubtStatus(doubtId, 'ACTIVE')
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function submitVideoContribution(doubtId: number) {
    const file = videoFiles[doubtId]
    if (!file) return
    try {
      await api.uploadVideoAnswer(doubtId, viewerId, drafts[doubtId] ?? '', file)
      setVideoFiles((prev) => ({ ...prev, [doubtId]: null }))
      setDrafts((prev) => ({ ...prev, [doubtId]: '' }))
      await api.updateDoubtStatus(doubtId, 'ACTIVE')
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <section>
      <h2>Contribution View</h2>
      <p>Filtered doubts based on your profile skills and strengths.</p>
      {error && <p className="error-box">{error}</p>}
      <div className="stack">
        {feed.map((doubt) => (
          <article key={doubt.id} className="card">
            <h3>{doubt.title}</h3>
            <p>{doubt.body}</p>
            <small>{doubt.course} · {doubt.category} · status {doubt.status}</small>
            <textarea
              value={drafts[doubt.id] ?? ''}
              onChange={(e) => setDrafts((prev) => ({ ...prev, [doubt.id]: e.target.value }))}
              placeholder="Write your explanation"
            />
            <div className="row">
              <button type="button" onClick={() => submitContribution(doubt.id)}>Submit Text Solution</button>
              <input
                type="file"
                accept="video/*"
                onChange={(e) => setVideoFiles((prev) => ({ ...prev, [doubt.id]: e.target.files?.[0] ?? null }))}
              />
              <button type="button" onClick={() => submitVideoContribution(doubt.id)} disabled={!videoFiles[doubt.id]}>
                Upload Video Solution
              </button>
              <button type="button" onClick={async () => { await api.upvoteDoubt(doubt.id); await loadFeed() }}>Upvote Doubt</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
