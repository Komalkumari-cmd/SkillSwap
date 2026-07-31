import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { api, type Answer, type Doubt } from '../api/client'

type NewDoubtForm = {
  title: string
  body: string
  course: string
  category: string
  tags: string
}

export default function Home() {
  const rawUser = localStorage.getItem('skillswap_user')
  const user = rawUser ? JSON.parse(rawUser) as { id: number; name: string } : null

  const [items, setItems] = useState<Doubt[]>([])
  const [answers, setAnswers] = useState<Answer[]>([])
  const [selected, setSelected] = useState<Doubt | null>(null)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [answerText, setAnswerText] = useState('')
  const [assistanceText, setAssistanceText] = useState('')
  const [newDoubt, setNewDoubt] = useState<NewDoubtForm>({
    title: '',
    body: '',
    course: '',
    category: '',
    tags: '',
  })
  const [error, setError] = useState('')

  const viewerId = useMemo(() => user?.id ?? 1, [user?.id])

  async function loadDoubts() {
    try {
      const data = await api.listDoubts({ q: query || undefined, status: status || undefined })
      setItems(data)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function loadAnswers(doubtId: number) {
    try {
      const data = await api.listAnswers(doubtId)
      setAnswers(data)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  useEffect(() => {
    loadDoubts()
  }, [])

  async function submitDoubt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    try {
      await api.createDoubt({
        title: newDoubt.title,
        body: newDoubt.body,
        course: newDoubt.course,
        category: newDoubt.category,
        tags: newDoubt.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
        createdById: viewerId,
      })
      setNewDoubt({ title: '', body: '', course: '', category: '', tags: '' })
      await loadDoubts()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function submitAnswer() {
    if (!selected || !answerText.trim()) return
    try {
      await api.createAnswer({ doubtId: selected.id, body: answerText.trim() }, viewerId)
      setAnswerText('')
      await loadAnswers(selected.id)
      await api.updateDoubtStatus(selected.id, 'ACTIVE')
      await loadDoubts()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function requestAssistance() {
    if (!selected || !assistanceText.trim()) return
    try {
      await api.createAssistance({
        doubtId: selected.id,
        requesterId: viewerId,
        message: assistanceText,
        availability: 'Flexible evenings',
      })
      setAssistanceText('')
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <section>
      <h2>Learning View</h2>
      <p>Post doubts, explore peer explanations, and request additional 1-on-1 support.</p>
      {error && <p className="error-box">{error}</p>}

      <form className="card" onSubmit={submitDoubt}>
        <h3>Post a Doubt</h3>
        <input value={newDoubt.title} onChange={(e) => setNewDoubt((v) => ({ ...v, title: e.target.value }))} placeholder="Title" required />
        <textarea value={newDoubt.body} onChange={(e) => setNewDoubt((v) => ({ ...v, body: e.target.value }))} placeholder="Describe your doubt" required />
        <div className="row">
          <input value={newDoubt.course} onChange={(e) => setNewDoubt((v) => ({ ...v, course: e.target.value }))} placeholder="Course" required />
          <input value={newDoubt.category} onChange={(e) => setNewDoubt((v) => ({ ...v, category: e.target.value }))} placeholder="Category" required />
        </div>
        <input value={newDoubt.tags} onChange={(e) => setNewDoubt((v) => ({ ...v, tags: e.target.value }))} placeholder="Tags (comma separated)" />
        <button type="submit">Create Doubt</button>
      </form>

      <div className="card">
        <h3>Explore Doubts</h3>
        <div className="row">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title/body/course" />
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All states</option>
            <option value="CREATED">Created</option>
            <option value="ACTIVE">Active</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
          <button type="button" onClick={loadDoubts}>Apply</button>
        </div>
        <div className="stack">
          {items.map((doubt) => (
            <article key={doubt.id} className={`doubt-card ${selected?.id === doubt.id ? 'selected' : ''}`}>
              <h4>{doubt.title}</h4>
              <p>{doubt.body}</p>
              <small>{doubt.course} · {doubt.status} · by {doubt.createdByName}</small>
              <div className="row">
                <button type="button" onClick={async () => { await api.upvoteDoubt(doubt.id); await loadDoubts() }}>Upvote ({doubt.upvotes})</button>
                <button type="button" onClick={async () => { await api.reportDoubt(doubt.id, 'Needs review'); await loadDoubts() }}>Report</button>
                <button type="button" onClick={async () => { setSelected(doubt); await loadAnswers(doubt.id) }}>Open Thread</button>
                <select value={doubt.status} onChange={async (e) => { await api.updateDoubtStatus(doubt.id, e.target.value); await loadDoubts() }}>
                  <option value="CREATED">Created</option>
                  <option value="ACTIVE">Active</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
            </article>
          ))}
        </div>
      </div>

      {selected && (
        <div className="card">
          <h3>Discussion Thread: {selected.title}</h3>
          <textarea value={answerText} onChange={(e) => setAnswerText(e.target.value)} placeholder="Write a text explanation" />
          <button type="button" onClick={submitAnswer}>Submit Explanation</button>

          <h4>Responses</h4>
          <div className="stack">
            {answers.map((ans) => (
              <article key={ans.id} className="answer-card">
                <p>{ans.body || 'Video response attached'}</p>
                {ans.videoUrl && <a href={`http://localhost:8080${ans.videoUrl}`} target="_blank" rel="noreferrer">Open Video</a>}
                <small>{ans.authorName}</small>
                <div className="row">
                  <button type="button" onClick={async () => { await api.upvoteAnswer(ans.id); await loadAnswers(selected.id) }}>Upvote ({ans.upvotes})</button>
                  <button type="button" onClick={async () => { await api.usefulAnswer(ans.id); await loadAnswers(selected.id) }}>Useful ({ans.usefulVotes ?? 0})</button>
                  <button type="button" onClick={async () => { await api.notUsefulAnswer(ans.id); await loadAnswers(selected.id) }}>Not Useful ({ans.notUsefulVotes ?? 0})</button>
                  <button type="button" onClick={async () => { await api.reportAnswer(ans.id, 'Incorrect or unsafe'); await loadAnswers(selected.id) }}>Report</button>
                </div>
              </article>
            ))}
          </div>

          <h4>Need more help?</h4>
          <textarea value={assistanceText} onChange={(e) => setAssistanceText(e.target.value)} placeholder="Request 1-on-1 assistance in this thread" />
          <button type="button" onClick={requestAssistance}>Request 1-on-1 Help</button>
        </div>
      )}
    </section>
  )
}
