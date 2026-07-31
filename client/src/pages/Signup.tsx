import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'

export default function Signup() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [academicBackground, setAcademicBackground] = useState('')
  const [skills, setSkills] = useState('')
  const [strengths, setStrengths] = useState('')
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    try {
      const response = await api.signup({
        name,
        email,
        password,
        role: 'STUDENT',
        academicBackground,
        skills: skills.split(',').map((x) => x.trim()).filter(Boolean),
        strengths: strengths.split(',').map((x) => x.trim()).filter(Boolean),
      })
      localStorage.setItem('skillswap_token', response.token)
      localStorage.setItem('skillswap_user', JSON.stringify(response.user))
      navigate('/')
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <section>
      <h2>Create an Account</h2>
      <p>Set up your profile so the platform can match doubts to your strengths.</p>
      {error && <p className="error-box">{error}</p>}
      <form className="card" onSubmit={submit}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" required />
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required />
        <input value={academicBackground} onChange={(e) => setAcademicBackground(e.target.value)} placeholder="Academic background" required />
        <input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Skills (comma separated)" />
        <input value={strengths} onChange={(e) => setStrengths(e.target.value)} placeholder="Subject strengths (comma separated)" />
        <button type="submit">Create Account</button>
      </form>
    </section>
  )
}
