import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import { useAuth } from '../providers/AuthProvider'

type StudentOrder = {
  _id: string
  xeroxType: 'black_white' | 'color'
  pageCount: number
  doubleSided: boolean
  status: 'Placed' | 'Processing' | 'Ready' | 'Completed'
  pickupDateTime: string
  costBreakdown: {
    total: number
  }
  paymentStatus: 'pending' | 'paid'
  createdAt: string
}

const statusFlow: StudentOrder['status'][] = ['Placed', 'Processing', 'Ready', 'Completed']

const costFormatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export default function StudentDashboard() {
  const { user } = useAuth()
  const [orders, setOrders] = useState<StudentOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get('/orders/my')
        setOrders(data.orders)
      } catch (err) {
        console.error(err)
        setError('Unable to fetch orders. Please refresh.')
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [])

  const nextPickup = useMemo(() => {
    if (!orders.length) return null
    const upcoming = [...orders]
      .filter((order) => new Date(order.pickupDateTime).getTime() >= Date.now())
      .sort((a, b) => new Date(a.pickupDateTime).getTime() - new Date(b.pickupDateTime).getTime())
    return upcoming[0] ?? null
  }, [orders])

  return (
    <section className="page-section space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-600">Student dashboard</p>
          <h1 className="text-3xl font-semibold text-slate-900">Track your Xerox orders</h1>
          <p className="text-sm text-slate-500">Status updates move from Placed → Processing → Ready → Completed.</p>
        </div>
        <Link to="/order" className="btn-primary">
          Place new order
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Profile overview</h2>
          <dl className="grid grid-cols-2 gap-3 text-sm text-slate-600">
            <div>
              <dt>Name</dt>
              <dd className="font-semibold text-slate-900">{user?.name}</dd>
            </div>
            <div>
              <dt>Department</dt>
              <dd className="font-semibold text-slate-900">{user?.department}</dd>
            </div>
            <div>
              <dt>Register No</dt>
              <dd className="font-semibold text-slate-900">{user?.registerNumber}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd className="font-semibold text-slate-900">{user?.phone}</dd>
            </div>
          </dl>
        </div>
        <div className="card space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">Upcoming pickup</h2>
          {nextPickup ? (
            <>
              <p className="text-sm text-slate-600">
                {new Date(nextPickup.pickupDateTime).toLocaleString(undefined, {
                  weekday: 'short',
                  hour: 'numeric',
                  minute: 'numeric',
                  day: 'numeric',
                  month: 'short',
                })}
              </p>
              <p className="text-sm text-slate-600">
                {nextPickup.xeroxType === 'color' ? 'Color' : 'Black & White'} • {nextPickup.pageCount} pages
              </p>
              <p className="text-sm font-semibold text-slate-900">{costFormatter.format(nextPickup.costBreakdown.total)}</p>
            </>
          ) : (
            <p className="text-sm text-slate-500">No upcoming pickups yet. Place a new order to get started.</p>
          )}
        </div>
      </div>

      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Type & pages</th>
              <th>Pickup</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td className="px-4 py-4 text-center text-sm text-slate-500" colSpan={6}>
                  Loading orders…
                </td>
              </tr>
            )}
            {!loading && !orders.length && (
              <tr>
                <td className="px-4 py-6 text-center text-sm text-slate-500" colSpan={6}>
                  No orders yet. Start by placing your first Xerox booking.
                </td>
              </tr>
            )}
            {!loading &&
              orders.map((order) => (
                <tr key={order._id} className="odd:bg-white even:bg-slate-50/40">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{order._id.slice(-8)}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">
                      {order.xeroxType === 'color' ? 'Color' : 'B&W'} ({order.pageCount} pgs)
                    </p>
                    <p className="text-xs text-slate-500">{order.doubleSided ? 'Double-sided' : 'Single-sided'}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {new Date(order.pickupDateTime).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {statusFlow.map((status) => (
                        <span
                          key={status}
                          className={`status-pill ${
                            statusFlow.indexOf(status) <= statusFlow.indexOf(order.status) ? 'bg-brand-50 text-brand-700' : ''
                          }`}
                          data-status={status}
                        >
                          {status}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className="status-pill" data-status={order.paymentStatus === 'paid' ? 'Completed' : 'Placed'}>
                      {order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {costFormatter.format(order.costBreakdown.total)}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

