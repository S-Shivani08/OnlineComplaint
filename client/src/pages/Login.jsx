import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../services/auth.service'

const Login = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [validationErrors, setValidationErrors] = useState({})

  const validateForm = () => {
    const errors = {}
    if (!email) {
      errors.email = 'Email address is required'
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'Please enter a valid email address'
    }
    if (!password) {
      errors.password = 'Password is required'
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters long'
    }
    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setValidationErrors({})

    if (!validateForm()) return

    setLoading(true)
    try {
      const response = await login(email, password)
      localStorage.setItem('token', response.token)
      localStorage.setItem('user', JSON.stringify(response.data))
      const role = response.data.role
      if (role === 'ADMIN') {
        navigate('/admin')
      } else if (role === 'OFFICER') {
        navigate('/officer')
      } else {
        navigate('/dashboard')
      }
      window.location.reload()
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials and try again.')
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
              <p className="text-sm uppercase tracking-[0.35em] text-amber-300">Secure portal access</p>
              <h2 className="text-3xl font-semibold sm:text-4xl">Citizen grievance access</h2>
              <p className="text-slate-300 leading-7">
                Sign in to file a complaint, track its progress, and stay updated on every response from your assigned officer.
              </p>
            </div>
            <div className="space-y-5 rounded-3xl bg-slate-950/60 p-6">
              <div className="flex items-start gap-4">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-amber-400 text-slate-950">
                  <i className="bi bi-shield-fill-check text-xl" />
                </span>
                <div>
                  <h3 className="font-semibold text-white">Secure verification</h3>
                  <p className="mt-2 text-sm text-slate-300">256-bit encryption secures login and complaint submission details.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-blue-500 text-white">
                  <i className="bi bi-envelope-paper-fill text-xl" />
                </span>
                <div>
                  <h3 className="font-semibold text-white">Instant notifications</h3>
                  <p className="mt-2 text-sm text-slate-300">Receive email alerts when statuses update or officer actions are taken.</p>
                </div>
              </div>
            </div>
            <div className="rounded-3xl bg-slate-950/80 px-6 py-5 text-sm text-slate-300">
              <p className="font-semibold text-white">Testing credentials</p>
              <ul className="mt-4 space-y-2">
                <li>Citizen: user@example.com / password123</li>
                <li>Officer: officer@example.com / password123</li>
                <li>Admin: admin@example.com / password123</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="rounded-[1.75rem] bg-slate-50 p-8 sm:p-10">
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-semibold text-slate-950">Welcome back</h2>
              <p className="mt-2 text-sm text-slate-500">Login with your registered account to continue.</p>
            </div>

            {error && (
              <div className="rounded-3xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-slate-700">Email address</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
                  placeholder="name@example.com"
                />
                {validationErrors.email && <p className="text-xs text-rose-600">{validationErrors.email}</p>}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="password" className="text-sm font-medium text-slate-700">Password</label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-sm font-medium text-amber-500 transition hover:text-amber-400"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
                  placeholder="Enter password"
                />
                {validationErrors.password && <p className="text-xs text-rose-600">{validationErrors.password}</p>}
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <label className="inline-flex items-center gap-2 text-sm text-slate-600">
                  <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-amber-500 focus:ring-amber-400" disabled={loading} />
                  Keep me signed in
                </label>
                <Link to="/forgot-password" className="text-sm font-medium text-amber-500 transition hover:text-amber-400">Forgot password?</Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center rounded-3xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? 'Verifying credentials...' : 'Access dashboard'}
              </button>
            </form>

            <p className="text-center text-sm text-slate-500">
              New to the portal?{' '}
              <Link to="/register" className="font-semibold text-amber-500 transition hover:text-amber-400">
                Create account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Login
