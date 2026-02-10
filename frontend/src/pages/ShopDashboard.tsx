import { ChangeEvent, useEffect, useMemo, useState } from 'react'
import api from '../utils/api'

type ShopOrder = {
  _id: string
  xeroxType: 'black_white' | 'color'
  pageCount: number
  doubleSided: boolean
  pickupDateTime: string
  status: 'Placed' | 'Processing' | 'Ready' | 'Completed'
  costBreakdown: { total: number }
  document?: {
    filename: string
    originalName: string
  }
  student: {
    name: string
    registerNumber: string
    department: string
    phone: string
  }
}

const STATUS_OPTIONS: ShopOrder['status'][] = ['Placed', 'Processing', 'Ready', 'Completed']
const costFormatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export default function ShopDashboard() {
  const [orders, setOrders] = useState<ShopOrder[]>([])
  const [statusFilter, setStatusFilter] = useState<ShopOrder['status'] | ''>('')
  const [dateFilter, setDateFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchOrders = async (params?: { status?: string; date?: string }) => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await api.get('/orders', { params })
      setOrders(data.orders)
    } catch (err) {
      console.error(err)
      setError('Unable to fetch orders. Please retry.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const params: { status?: string; date?: string } = {}
    if (statusFilter) params.status = statusFilter
    if (dateFilter) params.date = dateFilter
    fetchOrders(params)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, dateFilter])

  const handleStatusChange = async (orderId: string, status: ShopOrder['status']) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status })
      setOrders((prev) => prev.map((order) => (order._id === orderId ? { ...order, status } : order)))
    } catch (err) {
      console.error(err)
      setError('Unable to update status. Please try again.')
    }
  }

  const handleDownload = async (order: ShopOrder) => {
    try {
      const response = await api.get(`/orders/${order._id}/document`, {
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(response.data)
      const link = document.createElement('a')
      link.href = url
      link.download = order.document?.originalName ?? 'document'
      link.click()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      console.error(err)
      setError('Unable to download document.')
    }
  }

  const activeCounts = useMemo(() => {
    const counts: Record<ShopOrder['status'], number> = {
      Placed: 0,
      Processing: 0,
      Ready: 0,
      Completed: 0,
    }
    orders.forEach((order) => {
      counts[order.status] += 1
    })
    return counts
  }, [orders])

  const handleFilterChange = (event: ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = event.target
    if (name === 'status') setStatusFilter(value as ShopOrder['status'] | '')
    if (name === 'date') setDateFilter(value)
  }

  const clearFilters = () => {
    setStatusFilter('')
    setDateFilter('')
  }

  return (
    <section className="page-section space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-600">Shop dashboard</p>
          <h1 className="text-3xl font-semibold text-slate-900">Manage every student order</h1>
          <p className="text-sm text-slate-500">Update statuses, download files, and filter by pickup schedule.</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => fetchOrders()}>
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATUS_OPTIONS.map((status) => (
          <div key={status} className="card space-y-1">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{status}</p>
            <p className="text-2xl font-semibold text-slate-900">{activeCounts[status]}</p>
          </div>
        ))}
      </div>

      <div className="card space-y-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex flex-1 flex-col gap-1">
            <label className="label" htmlFor="statusFilter">
              Filter by status
            </label>
            <select
              id="statusFilter"
              name="status"
              className="select"
              value={statusFilter}
              onChange={handleFilterChange}
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-1 flex-col gap-1">
            <label className="label" htmlFor="dateFilter">
              Filter by pick-up date
            </label>
            <input
              id="dateFilter"
              name="date"
              type="date"
              value={dateFilter}
              onChange={handleFilterChange}
              className="input"
            />
          </div>
          <button type="button" onClick={clearFilters} className="btn-secondary">
            Clear filters
          </button>
        </div>
      </div>

      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Order details</th>
              <th>Pickup</th>
              <th>Cost</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td className="px-4 py-6 text-center text-sm text-slate-500" colSpan={6}>
                  Loading orders…
                </td>
              </tr>
            )}
            {!loading && !orders.length && (
              <tr>
                <td className="px-4 py-6 text-center text-sm text-slate-500" colSpan={6}>
                  No orders found for the selected filters.
                </td>
              </tr>
            )}
            {!loading &&
              orders.map((order) => (
                <tr key={order._id} className="odd:bg-white even:bg-slate-50/40">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{order.student.name}</p>
                    <p className="text-xs text-slate-500">
                      {order.student.department} • {order.student.registerNumber}
                    </p>
                    <p className="text-xs text-slate-400">{order.student.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {order.xeroxType === 'color' ? 'Color' : 'B&W'} • {order.pageCount} pages
                    <span className="block text-xs text-slate-500">{order.doubleSided ? 'Double-sided' : 'Single-sided'}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">{new Date(order.pickupDateTime).toLocaleString()}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{costFormatter.format(order.costBreakdown.total)}</td>
                  <td className="px-4 py-3 text-sm">
                    <select
                      className="select"
                      value={order.status}
                      onChange={(event) => handleStatusChange(order._id, event.target.value as ShopOrder['status'])}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="btn-secondary"
                        disabled={!order.document}
                        onClick={() => handleDownload(order)}
                      >
                        Download
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

