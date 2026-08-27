import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'

export default function Requests() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterBlood, setFilterBlood] = useState('all')
  const { user } = useAuth()

  const fetchRequests = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('blood_requests')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error) setRequests(data)
    setLoading(false)
  }

  useEffect(() => {
    fetchRequests()

    const channel = supabase
      .channel('blood_requests_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'blood_requests' }, () => {
        fetchRequests()
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  const pledgeToRequest = async (requestId) => {
    const { error } = await supabase.from('donations').insert({
      request_id: requestId,
      donor_id: user.id,
    })
    if (error) alert(error.message)
    else alert('Pledge recorded — the requester can now see you as a donor.')
  }

  const filtered = filterBlood === 'all'
    ? requests
    : requests.filter((r) => r.blood_group === filterBlood)

  return (
    <div className="page">
      <h2>Blood Requests</h2>
      <div className="filter-bar">
        <label>
          Filter by blood group:
          <select value={filterBlood} onChange={(e) => setFilterBlood(e.target.value)}>
            <option value="all">All</option>
            {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map((bg) => (
              <option key={bg} value={bg}>{bg}</option>
            ))}
          </select>
        </label>
      </div>

      {loading ? <p>Loading requests...</p> : (
        <div className="request-grid">
          {filtered.length === 0 && <p>No open requests right now.</p>}
          {filtered.map((r) => (
            <div key={r.id} className={`request-card urgency-${r.urgency}`}>
              <div className="request-top">
                <span className="blood-badge">{r.blood_group}</span>
                <span className={`status-pill ${r.status}`}>{r.status}</span>
              </div>
              <h3>{r.patient_name}</h3>
              <p>{r.hospital_name}, {r.city}</p>
              <p>Units needed: {r.units_needed}</p>
              <p>Urgency: <strong>{r.urgency}</strong></p>
              <p>Contact: {r.contact_phone}</p>
              {r.status === 'open' && r.requester_id !== user.id && (
                <button onClick={() => pledgeToRequest(r.id)}>I can donate</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
