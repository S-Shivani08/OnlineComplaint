import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../services/auth.service'

const Register = () => {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [address, setAddress] = useState('')
  const [role, setRole] = useState('USER')
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [validationErrors, setValidationErrors] = useState({})

  const validateForm = () => {
    const errors = {}
    if (!name.trim()) errors.name = 'Full name is required'
    else if (name.length < 2 || name.length > 50) errors.name = 'Name must be between 2 and 50 characters'
    if (!email.trim()) errors.email = 'Email address is required'
    else if (!/\S+@\S+\.\S+/.test(email)) errors.email = 'Please enter a valid email address'
    if (!phone.trim()) errors.phone = 'Phone number is required'
    else if (!/^\+?[1-9]\d{1,14}$/.test(phone.trim())) errors.phone = 'Please enter a valid phone number'
    if (!password) errors.password = 'Password is required'
    else if (password.length < 6) errors.password = 'Password must be at least 6 characters long'
    if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match'
    if (address.length > 200) errors.address = 'Address cannot exceed 200 characters'
    if (!agreeTerms) errors.agreeTerms = 'You must agree to the Terms of Service'
    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setValidationErrors({})

    if (!validateForm()) return

    setLoading(true)
    try {
      const response = await register({ name, email, phone, password, address, role })
      setSuccess('Account created successfully! Logging you in...')
      localStorage.setItem('token', response.token)
      localStorage.setItem('user', JSON.stringify(response.data))
      setTimeout(() => {
        if (response.data.role === 'ADMIN') navigate('/admin')
        else if (response.data.role === 'OFFICER') navigate('/officer')
        else navigate('/dashboard')
        window.location.reload()
      }, 1200)
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="mx-auto grid max-w-6xl gap-8 rounded-[2rem] bg-white p-6 shadow-soft sm:p-10 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-[1.75rem] bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 p-8 text-white shadow-xl sm:p-10">
          <div className="space-y-8">
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.35em] text-amber-300">Citizen registration</p>
              <h2 className="text-3xl font-semibold sm:text-4xl">Create your grievance profile</h2>
              <p className="text-slate-300 leading-7">
                Register to submit complaints, track timelines, and provide feedback on resolutions.
              </p>
            </div>
            <div className="space-y-5 rounded-3xl bg-slate-950/60 p-6">
              <div className="flex items-start gap-4">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-amber-400 text-slate-950">
                  <i className="bi bi-clock-fill text-xl" />
                </span>
                <div>
                  <h3 className="font-semibold text-white">24/7 intake</h3>
                  <p className="mt-2 text-sm text-slate-300">File issues any time with mobile-friendly complaint submission.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-emerald-500 text-white">
                  <i className="bi bi-hand-thumbs-up-fill text-xl" />
                </span>
                <div>
                  <h3 className="font-semibold text-white">Accountability</h3>
                  <p className="mt-2 text-sm text-slate-300">Feedback closes the loop on officer performance and case resolution.</p>
                </div>
              </div>
            </div>
            <div className="rounded-3xl bg-slate-950/80 px-6 py-5 text-sm text-slate-300">
              <p className="font-semibold text-white">Registration role</p>
              <p className="mt-3 text-slate-400">Choose Citizen for normal use, or Admin/Officer for internal access during testing.</p>
            </div>
          </div>
        </section>

        <section className="rounded-[1.75rem] bg-slate-50 p-8 sm:p-10">
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-semibold text-slate-950">Create your account</h2>
              <p className="mt-2 text-sm text-slate-500">Fill in the information below and start using the portal immediately.</p>
            </div>

            {error && <div className="rounded-3xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">{error}</div>}
            {success && <div className="rounded-3xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-700">{success}</div>}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2 space-y-2">
                  <label htmlFor="name" className="text-sm font-medium text-slate-700">Full name</label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading}
                    className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
                    placeholder="John Doe"
                  />
                  {validationErrors.name && <p className="text-xs text-rose-600">{validationErrors.name}</p>}
                </div>

                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium text-slate-700">Email</label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
                    placeholder="name@example.com"
                  />
                  {validationErrors.email && <p className="text-xs text-rose-600">{validationErrors.email}</p>}
                </div>

                <div className="space-y-2">
                  <label htmlFor="phone" className="text-sm font-medium text-slate-700">Phone</label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={loading}
                    className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
                    placeholder="+919876543210"
                  />
                  {validationErrors.phone && <p className="text-xs text-rose-600">{validationErrors.phone}</p>}
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <label htmlFor="address" className="text-sm font-medium text-slate-700">Home address</label>
                  <textarea
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    disabled={loading}
                    rows={4}
                    className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
                    placeholder="Enter your address"
                  />
                  {validationErrors.address && <p className="text-xs text-rose-600">{validationErrors.address}</p>}
                </div>

                <div className="space-y-2">
                  <label htmlFor="role" className="text-sm font-medium text-slate-700">Role</label>
                  <select
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    disabled={loading}
                    className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
                  >
                    <option value="USER">Citizen (USER)</option>
                    <option value="OFFICER">Department Officer (OFFICER)</option>
                    <option value="DEPARTMENT_HEAD">Department Head (DEPARTMENT_HEAD)</option>
                    <option value="ADMIN">System Administrator (ADMIN)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="password" className="text-sm font-medium text-slate-700">Password</label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
                      placeholder="Create password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-slate-800"
                    >
                      <i className={`bi ${showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`} />
                    </button>
                  </div>
                  {validationErrors.password && <p className="text-xs text-rose-600">{validationErrors.password}</p>}
                </div>

                <div className="space-y-2">
                  <label htmlFor="confirmPassword" className="text-sm font-medium text-slate-700">Confirm password</label>
                  <input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={loading}
                    className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
                    placeholder="Confirm password"
                  />
                  {validationErrors.confirmPassword && <p className="text-xs text-rose-600">{validationErrors.confirmPassword}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="inline-flex items-start gap-3 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      disabled={loading}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
                    />
                    <span>
                      I agree to the{' '}
                      <a href="#" className="font-semibold text-amber-500 hover:text-amber-400">Terms of Service</a>{' '}
                      &{' '}
                      <a href="#" className="font-semibold text-amber-500 hover:text-amber-400">Privacy Policy</a>
                    </span>
                  </label>
                  {validationErrors.agreeTerms && <p className="text-xs text-rose-600">{validationErrors.agreeTerms}</p>}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center rounded-3xl bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Creating account...' : 'Register account'}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-amber-500 hover:text-amber-400">
                Sign in here
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Register
