import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../providers/AuthProvider'

const navLinkBase = 'rounded-full px-4 py-2 text-sm font-medium transition'

export default function Navbar() {
  const { user, logout, isRole } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="border-b border-slate-200 bg-white/70 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="text-lg font-semibold text-slate-900">
          QuickCopy<span className="text-brand-600">X</span>
        </Link>

        <nav className="flex items-center gap-3">
          {user && isRole('student') && (
            <>
              <Link to="/order" className={`${navLinkBase} text-slate-600 hover:bg-slate-100`}>
                Order
              </Link>
              <Link to="/student" className={`${navLinkBase} text-slate-600 hover:bg-slate-100`}>
                My Orders
              </Link>
            </>
          )}
          {user && isRole('shop') && (
            <Link to="/shop" className={`${navLinkBase} text-slate-600 hover:bg-slate-100`}>
              Dashboard
            </Link>
          )}

          {!user && (
            <>
              <Link to="/login" className={`${navLinkBase} text-slate-600 hover:bg-slate-100`}>
                Login
              </Link>
              <Link
                to="/register"
                className={`${navLinkBase} bg-brand-600 text-white shadow-sm hover:bg-brand-700`}
              >
                Register
              </Link>
            </>
          )}

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className={`${navLinkBase} border border-slate-200 text-slate-600 hover:bg-slate-100`}
            >
              Logout
            </button>
          )}
        </nav>
      </div>
    </header>
  )
}

