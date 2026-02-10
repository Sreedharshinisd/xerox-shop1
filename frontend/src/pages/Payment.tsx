import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import api from '../utils/api'

type OrderSummary = {
  _id: string
  status: 'Placed' | 'Processing' | 'Ready' | 'Completed'
  paymentStatus: 'pending' | 'paid'
  xeroxType: 'black_white' | 'color'
  pageCount: number
  doubleSided: boolean
  pickupDateTime: string
  costBreakdown: {
    subtotal: number
    gst: number
    total: number
  }
}

type LocationState = {
  total?: number
}

const costFormatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export default function Payment() {
  const { orderId } = useParams<{ orderId: string }>()
  const location = useLocation()
  const navigate = useNavigate()

  const [order, setOrder] = useState<OrderSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const locationTotal = (location.state as LocationState | null)?.total

  const totalPayable = useMemo(() => {
    if (order) return order.costBreakdown.total
    if (locationTotal) return locationTotal
    return 0
  }, [locationTotal, order])

  useEffect(() => {
    const fetchOrder = async () => {
      if (!orderId) return
      try {
        const { data } = await api.get(`/orders/${orderId}`)
        setOrder(data.order)
      } catch (err) {
        console.error(err)
        setError('Unable to fetch order details. Please retry.')
      } finally {
        setLoading(false)
      }
    }

    fetchOrder()
  }, [orderId])

  const handlePayment = async () => {
    if (!orderId) return
    setError(null)
    try {
      await api.post('/payments/confirm', {
        orderId,
        paymentId: `mock_${Date.now()}`,
      })
      setSuccessMessage('Payment Successful! Your order is being processed.')
      setOrder((prev) => (prev ? { ...prev, paymentStatus: 'paid' } : prev))
    } catch (err) {
      console.error(err)
      setError('Unable to confirm payment. Please try again.')
    }
  }

  if (!orderId) {
    return (
      <section className="page-section">
        <div className="card text-center">
          <p className="text-sm text-slate-500">Missing order reference.</p>
          <Link to="/order" className="btn-primary mt-4 inline-flex">
            Create new order
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="page-section space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-600">Payment</p>
          <h1 className="text-3xl font-semibold text-slate-900">Secure payment flow</h1>
          <p className="text-sm text-slate-500">We simulate payment to keep the experience simple for campus kiosks.</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => navigate('/order')}>
          Back to order form
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-4">
          {loading && <p className="text-sm text-slate-500">Loading order summary…</p>}
          {!loading && order && (
            <>
              <div>
                <p className="text-sm font-semibold text-slate-900">Order ID</p>
                <p className="text-xs font-mono text-slate-500">{order._id}</p>
              </div>
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-slate-500">Type</dt>
                  <dd className="font-semibold text-slate-800">
                    {order.xeroxType === 'color' ? 'Color' : 'Black & White'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Pages</dt>
                  <dd className="font-semibold text-slate-800">
                    {order.pageCount} ({order.doubleSided ? 'Double-sided' : 'Single-sided'})
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Pickup time</dt>
                  <dd className="font-semibold text-slate-800">
                    {new Date(order.pickupDateTime).toLocaleString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Payment status</dt>
                  <dd>
                    <span className="status-pill" data-status={order.paymentStatus === 'paid' ? 'Completed' : 'Placed'}>
                      {order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                    </span>
                  </dd>
                </div>
              </dl>
              <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                <p>Order status: {order.status}</p>
                <p className="text-xs text-slate-400">Shop owner will update it to Processing → Ready → Completed.</p>
              </div>
            </>
          )}
        </div>

        <div className="card space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Total payable</h2>
            <p className="text-4xl font-bold text-slate-900">{costFormatter.format(totalPayable)}</p>
            <p className="text-xs text-slate-500">Includes 18% GST</p>
          </div>

          {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {successMessage && (
            <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
              {successMessage}
            </div>
          )}

          {!successMessage ? (
            <button type="button" onClick={handlePayment} className="btn-primary w-full">
              Pay & confirm
            </button>
          ) : (
            <Link to="/student" className="btn-primary w-full">
              Go to dashboard
            </Link>
          )}
        </div>
      </div>

      {successMessage && order && (
        <div className="card space-y-3 text-center">
          <p className="text-xl font-semibold text-emerald-700">Your Xerox order is successfully placed!</p>
          <p className="text-sm text-slate-600">Order ID: {order._id}</p>
          <p className="text-sm text-slate-600">Total paid: {costFormatter.format(totalPayable)}</p>
        </div>
      )}
    </section>
  )
}

