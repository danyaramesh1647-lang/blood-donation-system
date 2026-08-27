import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [stats, setStats] = useState({ openRequests: 0, myRequests: 0, myPledges: 0 })

  useEffect(() => {
    const load = async () => {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()
      setProfile(profileData)

      const { count: openCount } = await supabase
        .from('blood_requests')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'open')

      const { count: myReqCount } = await supabase
        .from('blood_requests')
        .select('*', { count: 'exact', head: true })
        .eq('requester_id', user.id)

      const { count: myPledgeCount } = await supabase
        .from('donations')
        .select('*', { count: 'exact', head: true })
        .eq('donor_id', user.id)

      setStats({
        openRequests: openCount ?? 0,
        myRequests: myReqCount ?? 0,
        myPledges: myPledgeCount ?? 0,
      })
    }
    load()
  }, [user])

  return (
    <div className="page">
      <h2>Welcome{profile ? `, ${profile.full_name}` : ''} 🩸</h2>
      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-num">{stats.openRequests}</span>
          <span>Open Requests</span>
        </div>
        <div className="stat-card">
          <span className="stat-num">{stats.myRequests}</span>
          <span>My Requests</span>
        </div>
        <div className="stat-card">
          <span className="stat-num">{stats.myPledges}</span>
          <span>My Pledges</span>
        </div>
      </div>
      <div className="dashboard-actions">
        <Link to="/requests" className="btn">Browse Requests</Link>
        <Link to="/requests/new" className="btn btn-outline">Create Emergency Request</Link>
      </div>
    </div>
  )
}
