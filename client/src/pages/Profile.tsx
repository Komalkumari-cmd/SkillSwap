import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { api, type User } from '../api/client'

export default function Profile() {
  const rawUser = localStorage.getItem('skillswap_user')
  const user = rawUser ? JSON.parse(rawUser) as { id: number } : null
  const userId = useMemo(() => user?.id ?? 1, [user?.id])

  const [profile, setProfile] = useState<User | null>(null)
  const [skillsText, setSkillsText] = useState('')
  const [strengthsText, setStrengthsText] = useState('')
  const [error, setError] = useState('')

  async function load() {
    try {
      const data = await api.getUser(userId)
      setProfile(data)
      setSkillsText((data.skills ?? []).join(', '))
      setStrengthsText((data.strengths ?? []).join(', '))
    } catch (e) {
      setError((e as Error).message)
    }
  }

  useEffect(() => {
    load()
  }, [userId])

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!profile) return
    try {
      const updated = await api.updateUser(userId, {
        name: profile.name,
        role: profile.role,
        academicBackground: profile.academicBackground,
        skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        strengths: strengthsText.split(',').map((s) => s.trim()).filter(Boolean),
      })
      setProfile(updated)
      localStorage.setItem('skillswap_user', JSON.stringify(updated))
    } catch (e) {
      setError((e as Error).message)
    }
  }

  if (!profile) {
    return <section><h2>Your Profile</h2><p>Loading profile...</p>{error && <p className="error-box">{error}</p>}</section>
  }

  return (
    <section>
      <h2>Your Profile</h2>
      <p>Manage your academic background and strengths used by contribution filtering.</p>
      {error && <p className="error-box">{error}</p>}
      <form className="card" onSubmit={save}>
        <input value={profile.name} onChange={(e) => setProfile((prev) => prev ? { ...prev, name: e.target.value } : prev)} />
        <input value={profile.email} disabled />
        <input value={profile.academicBackground ?? ''} onChange={(e) => setProfile((prev) => prev ? { ...prev, academicBackground: e.target.value } : prev)} placeholder="Academic background" />
        <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="Skills (comma separated)" />
        <input value={strengthsText} onChange={(e) => setStrengthsText(e.target.value)} placeholder="Strengths (comma separated)" />
        <button type="submit">Save Profile</button>
      </form>
    </section>
  )
}
