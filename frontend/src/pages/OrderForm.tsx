import { FormEvent, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../providers/AuthProvider'

type XeroxType = 'black_white' | 'color'
type DocumentSource = 'upload' | 'codetantra'

type FormState = {
  xeroxType: XeroxType
  pageCount: number
  doubleSided: boolean
  pickupDate: string
  pickupTime: string
  documentSource: DocumentSource
  codeTantraEmail: string
  codeTantraPassword: string
}

const RATES: Record<XeroxType, number> = {
  black_white: 0.5,
  color: 2,
}

const GST_RATE = 0.18

const allowedMimeTypes = '.pdf,.doc,.docx,.jpg,.jpeg,.png'

const costFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
})

export default function OrderForm() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState<FormState>({
    xeroxType: 'black_white',
    pageCount: 20,
    doubleSided: false,
    pickupDate: '',
    pickupTime: '',
    documentSource: 'upload',
    codeTantraEmail: '',
    codeTantraPassword: '',
  })
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const effectivePages = useMemo(
    () => (form.doubleSided ? Math.ceil(form.pageCount / 2) : form.pageCount),
    [form.pageCount, form.doubleSided],
  )

  const subtotal = useMemo(() => effectivePages * RATES[form.xeroxType], [effectivePages, form.xeroxType])
  const gst = useMemo(() => subtotal * GST_RATE, [subtotal])
  const total = useMemo(() => subtotal + gst, [subtotal, gst])

  const updateForm = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleNumberChange = (key: 'pageCount') => (value: number) => {
    const sanitized = Number.isNaN(value) ? 1 : Math.max(1, value)
    updateForm(key, sanitized as FormState[typeof key])
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!form.pickupDate || !form.pickupTime) {
      setError('Please select a pickup date and time.')
      return
    }

    if (form.documentSource === 'upload' && !file) {
      setError('Please attach a document to continue.')
      return
    }

    if (form.documentSource === 'codetantra' && (!form.codeTantraEmail || !form.codeTantraPassword)) {
      setError('Please provide CodeTantra credentials to continue.')
      return
    }

    const pickupDateTime = new Date(`${form.pickupDate}T${form.pickupTime}`)

    const payload = new FormData()
    payload.append('xeroxType', form.xeroxType)
    payload.append('pageCount', String(form.pageCount))
    payload.append('doubleSided', String(form.doubleSided))
    payload.append('pickupDateTime', pickupDateTime.toISOString())
    payload.append('documentSource', form.documentSource)

    if (form.documentSource === 'upload' && file) {
      payload.append('document', file)
    }

    if (form.documentSource === 'codetantra') {
      payload.append('codeTantraEmail', form.codeTantraEmail)
      payload.append('codeTantraPassword', form.codeTantraPassword)
    }

    setLoading(true)
    try {
      const { data } = await api.post('/orders', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      navigate(`/payment/${data.order._id}`, {
        state: {
          total: data.order.costBreakdown.total,
        },
        replace: true,
      })
    } catch (err) {
      console.error(err)
      setError('Unable to place order. Please verify your details and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-section space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-600">Student order flow</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-900">Book your Xerox slot</h1>
          <p className="text-sm text-slate-500">
            Upload documents, schedule pickup, and see the full cost including GST before paying.
          </p>
        </div>
        <Link to="/student" className="btn-secondary">
          View order status
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <form onSubmit={handleSubmit} className="card space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Xerox type</label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(['black_white', 'color'] as XeroxType[]).map((type) => (
                  <button
                    type="button"
                    key={type}
                    onClick={() => updateForm('xeroxType', type)}
                    className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${
                      form.xeroxType === type ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {type === 'black_white' ? 'Black & White' : 'Color'}
                    <span className="block text-xs font-normal text-slate-500">
                      {type === 'black_white' ? '₹0.50 / page' : '₹2.00 / page'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label" htmlFor="pageCount">
                Page count
              </label>
              <input
                id="pageCount"
                type="number"
                min={1}
                className="input"
                value={form.pageCount}
                onChange={(event) => handleNumberChange('pageCount')(Number(event.target.value))}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 p-4">
              <input
                type="radio"
                name="sided"
                className="h-4 w-4 accent-brand-600"
                checked={!form.doubleSided}
                onChange={() => updateForm('doubleSided', false)}
              />
              <div>
                <p className="text-sm font-semibold text-slate-800">Single-sided</p>
                <p className="text-xs text-slate-500">Standard pagination</p>
              </div>
            </label>
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 p-4">
              <input
                type="radio"
                name="sided"
                className="h-4 w-4 accent-brand-600"
                checked={form.doubleSided}
                onChange={() => updateForm('doubleSided', true)}
              />
              <div>
                <p className="text-sm font-semibold text-slate-800">Double-sided</p>
                <p className="text-xs text-slate-500">Page count ÷ 2</p>
              </div>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="pickupDate">
                Pickup date
              </label>
              <input
                id="pickupDate"
                type="date"
                className="input"
                value={form.pickupDate}
                onChange={(event) => updateForm('pickupDate', event.target.value)}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="pickupTime">
                Pickup time
              </label>
              <input
                id="pickupTime"
                type="time"
                className="input"
                value={form.pickupTime}
                onChange={(event) => updateForm('pickupTime', event.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="label">Document source</label>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <button
                type="button"
                onClick={() => updateForm('documentSource', 'upload')}
                className={`rounded-2xl border p-4 text-left text-sm transition ${
                  form.documentSource === 'upload' ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600'
                }`}
              >
                Upload from desktop
                <span className="mt-1 block text-xs text-slate-500">PDF, DOCX, JPG up to 10 MB</span>
              </button>
              <button
                type="button"
                onClick={() => updateForm('documentSource', 'codetantra')}
                className={`rounded-2xl border p-4 text-left text-sm transition ${
                  form.documentSource === 'codetantra'
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                Fetch from CodeTantra
                <span className="mt-1 block text-xs text-slate-500">Provide your CodeTantra credentials</span>
              </button>
            </div>
          </div>

          {form.documentSource === 'upload' ? (
            <div>
              <label className="label" htmlFor="document">
                Upload document
              </label>
              <input
                id="document"
                type="file"
                className="input"
                accept={allowedMimeTypes}
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              />
              <p className="mt-1 text-xs text-slate-500">Accepted formats: PDF, DOCX, JPG. Max 10 MB.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="ctEmail">
                  CodeTantra email
                </label>
                <input
                  id="ctEmail"
                  type="email"
                  className="input"
                  value={form.codeTantraEmail}
                  onChange={(event) => updateForm('codeTantraEmail', event.target.value)}
                />
              </div>
              <div>
                <label className="label" htmlFor="ctPassword">
                  CodeTantra password
                </label>
                <input
                  id="ctPassword"
                  type="password"
                  className="input"
                  value={form.codeTantraPassword}
                  onChange={(event) => updateForm('codeTantraPassword', event.target.value)}
                />
              </div>
            </div>
          )}

          {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Submitting…' : 'Continue to payment'}
          </button>
        </form>

        <aside className="space-y-4">
          <div className="card space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Student details</h2>
              <p className="text-xs text-slate-500">Auto filled from your profile</p>
            </div>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Name</dt>
                <dd className="font-semibold text-slate-800">{user?.name ?? '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Department</dt>
                <dd className="font-semibold text-slate-800">{user?.department ?? '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Register No</dt>
                <dd className="font-semibold text-slate-800">{user?.registerNumber ?? '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Phone</dt>
                <dd className="font-semibold text-slate-800">{user?.phone ?? '—'}</dd>
              </div>
            </dl>
          </div>

          <div className="card space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Cost summary</h3>
              <p className="text-xs text-slate-500">Automatically updated</p>
            </div>
            <dl className="space-y-2 text-sm text-slate-600">
              <div className="flex justify-between">
                <dt>
                  Pages billed{' '}
                  <span className="text-xs text-slate-400">
                    ({form.doubleSided ? 'double-sided' : 'single-sided'})
                  </span>
                </dt>
                <dd className="font-semibold text-slate-800">{effectivePages} pages</dd>
              </div>
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd className="font-semibold text-slate-800">{costFormatter.format(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>GST (18%)</dt>
                <dd className="font-semibold text-slate-800">{costFormatter.format(gst)}</dd>
              </div>
            </dl>
            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <p className="text-sm font-semibold text-slate-700">Total payable</p>
              <p className="text-2xl font-bold text-slate-900">{costFormatter.format(total)}</p>
            </div>
          </div>

          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs text-slate-500">
            By continuing, you agree that your files will be deleted automatically 24 hours after fulfilment. The shop
            owner can update your order status to Processing → Ready → Completed. You can track everything inside the student
            dashboard.
          </div>
        </aside>
      </div>
    </section>
  )
}

