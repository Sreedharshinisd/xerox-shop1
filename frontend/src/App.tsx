import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import PrivateRoute from './components/PrivateRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import OrderForm from './pages/OrderForm'
import Payment from './pages/Payment'
import StudentDashboard from './pages/StudentDashboard'
import ShopDashboard from './pages/ShopDashboard'

function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-12">
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<PrivateRoute roles={['student']} />}>
            <Route path="/order" element={<OrderForm />} />
            <Route path="/payment/:orderId" element={<Payment />} />
            <Route path="/student" element={<StudentDashboard />} />
          </Route>

          <Route element={<PrivateRoute roles={['shop']} />}>
            <Route path="/shop" element={<ShopDashboard />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App

