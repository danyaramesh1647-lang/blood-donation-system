import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../supabaseClient'

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

export default function Signup() {
  const [form, setForm] = useState({
    email: '', password: '', fullName: '', phone: '', bloodGroup: 'O+', city: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { data, error: signUpError } = await signUp(form.email, form.password)
    if (signUpError) {
      setError(signUpError.message)
      setLoading(false)
      return
    }

    const userId = data.user?.id
    if (userId) {
      const { error: profileError } = await supabase.from('profiles').insert({
        id: userId,
        full_name: form.fullName,
        phone: form.phone,
        blood_group: form.bloodGroup,
        city: form.city,
      })
      if (profileError) {
        setError(`Account created but profile save failed: ${profileError.message}`)
        setLoading(false)
        return
      }
    }

    setLoading(false)
    navigate('/dashboard')
  }

  return (
    <div className="auth-page">
      <form onSubmit={handleSubmit} className="auth-form">
        <h2>Sign Up</h2>
        {error && <p className="error-text">{error}</p>}
        <label>
          Full Name
          <input value={form.fullName} onChange={update('fullName')} required />
        </label>
        <label>
          Email
          <input type="email" value={form.email} onChange={update('email')} required />
        </label>
        <label>
          Password
          <input type="password" value={form.password} onChange={update('password')} required minLength={6} />
        </label>
        <label>
          Phone
          <input value={form.phone} onChange={update('phone')} required />
        </label>
        <label>
          Blood Group
          <select value={form.bloodGroup} onChange={update('bloodGroup')}>
            {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
          </select>
        </label>
        <label>
          City
          <input value={form.city} onChange={update('city')} required />
        </label>
        <button type="submit" disabled={loading}>{loading ? 'Creating account...' : 'Sign Up'}</button>
        <p>Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </div>
  )
}
