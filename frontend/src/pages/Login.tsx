import { FormEvent, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../providers/AuthProvider'
import type { Role } from '../utils/auth'

const roleTabs: { value: Role; label: string }[] = [
  { value: 'student', label: 'Student' },
  { value: 'shop', label: 'Shop Owner' },
]

export default function Login() {
  const navigate = useNavigate()
  const { setAuth, user } = useAuth()
  const [role, setRole] = useState<Role>('student')
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', form)
      setAuth(data)
      const destination = data.user.role === 'student' ? '/order' : '/shop'
      navigate(destination, { replace: true })
    } catch (err) {
      console.error(err)
      setError('Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (user) {
    const destination = user.role === 'student' ? '/student' : '/shop'
    return <Navigate to={destination} replace />
  }

  return (
    <section className="page-section flex flex-col gap-8 lg:flex-row lg:items-center">
      <div className="flex-1 space-y-4">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-600">QuickCopy Portal</p>
        <h1 className="text-3xl font-semibold text-slate-900 sm:text-4xl">
          Login to manage your Xerox jobs in one dashboard
        </h1>
        <p className="max-w-xl text-slate-500">
          Students can place orders, upload files, and track progress. Shop owners get a live feed of every order, status
          updates, and document downloads.
        </p>
        <ul className="flex flex-wrap gap-4 text-sm text-slate-500">
          <li className="rounded-full border border-slate-200 px-4 py-2">Secure uploads</li>
          <li className="rounded-full border border-slate-200 px-4 py-2">Live status tracking</li>
          <li className="rounded-full border border-slate-200 px-4 py-2">Instant GST invoice</li>
        </ul>
      </div>

      <div className="card flex-1 max-w-md">
        <div className="mb-6 flex gap-2 rounded-full bg-slate-100 p-1">
          {roleTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setRole(tab.value)}
              className={`w-1/2 rounded-full py-2 text-sm font-semibold transition ${
                role === tab.value ? 'bg-white shadow text-brand-600' : 'text-slate-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="input"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="input"
              value={form.password}
              onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
              required
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Signing in…' : `Login as ${role === 'student' ? 'Student' : 'Shop Owner'}`}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Need an account?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-500">
            Register now
          </Link>
        </p>
      </div>
    </section>
  )
}

