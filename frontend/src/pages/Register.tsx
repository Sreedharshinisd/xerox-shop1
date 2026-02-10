import { FormEvent, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../providers/AuthProvider'
import type { Role } from '../utils/auth'

type StudentForm = {
  name: string
  email: string
  password: string
  department: string
  registerNumber: string
  phone: string
}

type ShopForm = {
  name: string
  email: string
  password: string
}

const initialStudent: StudentForm = {
  name: '',
  email: '',
  password: '',
  department: '',
  registerNumber: '',
  phone: '',
}

const initialShop: ShopForm = {
  name: '',
  email: '',
  password: '',
}

const departments = ['CSE', 'ECE', 'EEE', 'Mechanical', 'Civil', 'MBA', 'Design']

export default function Register() {
  const navigate = useNavigate()
  const { setAuth, user } = useAuth()

  const [role, setRole] = useState<Role>('student')
  const [studentForm, setStudentForm] = useState<StudentForm>(initialStudent)
  const [shopForm, setShopForm] = useState<ShopForm>(initialShop)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isStudent = role === 'student'

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      if (isStudent) {
        const { data } = await api.post('/auth/register/student', studentForm)
        setAuth(data)
        navigate('/order', { replace: true })
      } else {
        const { data } = await api.post('/auth/register/shop', shopForm)
        setAuth(data)
        navigate('/shop', { replace: true })
      }
    } catch (err) {
      console.error(err)
      setError('Unable to register. Please re-check the details and try again.')
    } finally {
      setLoading(false)
    }
  }

  if (user) {
    const destination = user.role === 'student' ? '/student' : '/shop'
    return <Navigate to={destination} replace />
  }

  return (
    <section className="page-section space-y-8">
      <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-600">Create an account</p>
            <h1 className="text-3xl font-semibold text-slate-900">Choose your portal</h1>
            <p className="text-sm text-slate-500">
              Students place orders and track statuses. Shop owners manage every booking from one dashboard.
            </p>
          </div>
          <div className="flex gap-2 rounded-full bg-slate-100 p-1">
            {(['student', 'shop'] as Role[]).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRole(value)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  role === value ? 'bg-white shadow text-brand-600' : 'text-slate-500'
                }`}
              >
                {value === 'student' ? 'Student' : 'Shop Owner'}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">
              Name
            </label>
            <input
              id="name"
              className="input"
              value={isStudent ? studentForm.name : shopForm.name}
              onChange={(event) => {
                const { value } = event.target
                if (isStudent) setStudentForm((prev) => ({ ...prev, name: value }))
                else setShopForm((prev) => ({ ...prev, name: value }))
              }}
              required
            />
          </div>

          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="input"
              value={isStudent ? studentForm.email : shopForm.email}
              onChange={(event) => {
                const { value } = event.target
                if (isStudent) setStudentForm((prev) => ({ ...prev, email: value }))
                else setShopForm((prev) => ({ ...prev, email: value }))
              }}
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
              value={isStudent ? studentForm.password : shopForm.password}
              onChange={(event) => {
                const { value } = event.target
                if (isStudent) setStudentForm((prev) => ({ ...prev, password: value }))
                else setShopForm((prev) => ({ ...prev, password: value }))
              }}
              required
            />
          </div>

          {isStudent && (
            <>
              <div>
                <label className="label" htmlFor="department">
                  Department
                </label>
                <select
                  id="department"
                  className="select"
                  value={studentForm.department}
                  onChange={(event) => setStudentForm((prev) => ({ ...prev, department: event.target.value }))}
                  required
                >
                  <option value="">Select department</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label" htmlFor="registerNumber">
                  Register number
                </label>
                <input
                  id="registerNumber"
                  className="input"
                  value={studentForm.registerNumber}
                  onChange={(event) => setStudentForm((prev) => ({ ...prev, registerNumber: event.target.value }))}
                  required
                />
              </div>

              <div>
                <label className="label" htmlFor="phone">
                  Phone
                </label>
                <input
                  id="phone"
                  type="tel"
                  className="input"
                  value={studentForm.phone}
                  onChange={(event) => setStudentForm((prev) => ({ ...prev, phone: event.target.value }))}
                  required
                />
              </div>
            </>
          )}

          {error && (
            <div className="md:col-span-2 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary md:col-span-2" disabled={loading}>
            {loading ? 'Creating account…' : `Register as ${isStudent ? 'Student' : 'Shop owner'}`}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-500">
            Login here
          </Link>
        </p>
      </div>
    </section>
  )
}
