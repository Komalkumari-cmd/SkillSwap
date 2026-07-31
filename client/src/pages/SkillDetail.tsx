import { useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { api, type Answer, type Doubt } from '../api/client'

export default function SkillDetail() {
  const { id } = useParams()
  const [doubt, setDoubt] = useState<Doubt | null>(null)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      if (!id) return
      try {
        const data = await api.getDoubt(id)
        const related = await api.listAnswers(data.id)
        setDoubt(data)
        setAnswers(related)
      } catch (e) {
        setError((e as Error).message)
      }
    }
    load()
  }, [id])

  return (
    <section>
      <h2>Doubt Detail</h2>
      {error && <p className="error-box">{error}</p>}
      {!doubt && !error && <p>Loading doubt #{id}...</p>}
      {doubt && (
        <article className="card">
          <h3>{doubt.title}</h3>
          <p>{doubt.body}</p>
          <small>{doubt.course} · {doubt.category} · {doubt.status}</small>
        </article>
      )}
      <div className="card">
        <h3>Responses</h3>
        <div className="stack">
          {answers.map((a) => (
            <article key={a.id} className="answer-card">
              <p>{a.body ?? 'Video response'}</p>
              <small>{a.authorName} · Useful: {a.usefulVotes ?? 0} · Not Useful: {a.notUsefulVotes ?? 0}</small>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
