import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export default function NewRequest() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    patientName: '', bloodGroup: 'O+', unitsNeeded: 1,
    hospitalName: '', city: '', urgency: 'normal', contactPhone: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { error } = await supabase.from('blood_requests').insert({
      requester_id: user.id,
      patient_name: form.patientName,
      blood_group: form.bloodGroup,
      units_needed: Number(form.unitsNeeded),
      hospital_name: form.hospitalName,
      city: form.city,
      urgency: form.urgency,
      contact_phone: form.contactPhone,
    })

    setLoading(false)
    if (error) setError(error.message)
    else navigate('/requests')
  }

  return (
    <div className="page">
      <form onSubmit={handleSubmit} className="auth-form">
        <h2>New Blood Request</h2>
        {error && <p className="error-text">{error}</p>}
        <label>
          Patient Name
          <input value={form.patientName} onChange={update('patientName')} required />
        </label>
        <label>
          Blood Group Needed
          <select value={form.bloodGroup} onChange={update('bloodGroup')}>
            {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
          </select>
        </label>
        <label>
          Units Needed
          <input type="number" min={1} value={form.unitsNeeded} onChange={update('unitsNeeded')} required />
        </label>
        <label>
          Hospital Name
          <input value={form.hospitalName} onChange={update('hospitalName')} required />
        </label>
        <label>
          City
          <input value={form.city} onChange={update('city')} required />
        </label>
        <label>
          Urgency
          <select value={form.urgency} onChange={update('urgency')}>
            <option value="normal">Normal</option>
            <option value="urgent">Urgent</option>
            <option value="critical">Critical</option>
          </select>
        </label>
        <label>
          Contact Phone
          <input value={form.contactPhone} onChange={update('contactPhone')} required />
        </label>
        <button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Submit Request'}</button>
      </form>
    </div>
  )
}
