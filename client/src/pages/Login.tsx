import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('student@test.com')
  const [password, setPassword] = useState('password123')
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    try {
      const response = await api.login(email, password)
      localStorage.setItem('skillswap_token', response.token)
      localStorage.setItem('skillswap_user', JSON.stringify(response.user))
      navigate('/')
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <section>
      <h2>Login</h2>
      <p>Sign in to access your personalized learning and contribution feed.</p>
      {error && <p className="error-box">{error}</p>}
      <form className="card" onSubmit={submit}>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required />
        <button type="submit">Login</button>
      </form>
      <p>No account? <Link to="/signup">Create one</Link></p>
    </section>
  )
}
