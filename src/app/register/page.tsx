'use client'

import { useState } from 'react'
import { register } from '@/lib/auth'
import { useRouter } from 'next/navigation'

export default function RegisterPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await register(username, password)
      router.push('/')
      router.refresh()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 360, margin: '64px auto' }}>
      <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 16 }}>Register</h1>
      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
        <input
          placeholder='Username'
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete='username'
          required
          style={{ padding: 8, border: '1px solid #ccc', borderRadius: 6 }}
        />
        <input
          type='password'
          placeholder='Password'
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete='new-password'
          required
          style={{ padding: 8, border: '1px solid #ccc', borderRadius: 6 }}
        />
        {error && <div style={{ color: 'crimson' }}>{error}</div>}
        <button type='submit' disabled={loading} style={{ padding: 10, borderRadius: 6, background: '#111', color: '#fff' }}>
          {loading ? 'Registering…' : 'Create Account'}
        </button>
        <div style={{ textAlign: 'center', marginTop: 8, fontSize: 14, color: '#666' }}>
          Already have an account?{' '}
          <a href='/login' style={{ color: '#2563eb', textDecoration: 'underline' }}>
            Sign in
          </a>
        </div>
      </form>
    </div>
  )
}
