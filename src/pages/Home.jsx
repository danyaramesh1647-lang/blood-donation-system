import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { user } = useAuth()

  return (
    <div className="hero">
      <h1>Cloud-Based Blood Donation & Emergency Request Management System</h1>
      <p>Connecting donors with patients in real time — built on React, Supabase, and Docker.</p>
      <div className="hero-actions">
        {user ? (
          <Link to="/dashboard" className="btn">Go to Dashboard</Link>
        ) : (
          <>
            <Link to="/signup" className="btn">Get Started</Link>
            <Link to="/login" className="btn btn-outline">Login</Link>
          </>
        )}
      </div>
    </div>
  )
}
