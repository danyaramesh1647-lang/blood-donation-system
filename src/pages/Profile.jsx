import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from '../context/AuthContext'

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export default function Profile() {
  const { user } = useAuth()
  const [form, setForm] = useState(null)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setForm(data)
    }
    load()
  }, [user])

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaved(false)
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: form.full_name,
        phone: form.phone,
        blood_group: form.blood_group,
        city: form.city,
        is_donor: form.is_donor,
      })
      .eq('id', user.id)
    if (error) setError(error.message)
    else setSaved(true)
  }

  if (!form) return <div className="page">Loading profile...</div>

  return (
    <div className="page">
      <form onSubmit={handleSubmit} className="auth-form">
        <h2>My Profile</h2>
        {error && <p className="error-text">{error}</p>}
        {saved && <p className="success-text">Profile updated.</p>}
        <label>
          Full Name
          <input value={form.full_name || ''} onChange={update('full_name')} required />
        </label>
        <label>
          Phone
          <input value={form.phone || ''} onChange={update('phone')} required />
        </label>
        <label>
          Blood Group
          <select value={form.blood_group || 'O+'} onChange={update('blood_group')}>
            {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
          </select>
        </label>
        <label>
          City
          <input value={form.city || ''} onChange={update('city')} required />
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={!!form.is_donor}
            onChange={(e) => setForm({ ...form, is_donor: e.target.checked })}
          />
          Available as a donor
        </label>
        <button type="submit">Save Changes</button>
      </form>
    </div>
  )
}
