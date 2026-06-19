import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageShell from '../components/common/PageShell'
import { forgotPassword } from '../services/auth.service'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [notification, setNotification] = useState({ message: '', type: '' })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setNotification({ message: '', type: '' })

    try {
      const response = await forgotPassword(email)
      setNotification({ message: response.message || 'If that email is registered, a reset link has been sent.', type: 'success' })
      setEmail('')
    } catch (error) {
      setNotification({ message: error.message || 'Unable to send password reset link.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageShell
      title="Forgot Password"
      description="Enter your email address to receive a secure password reset link."
    >
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
        <p className="mb-6 text-slate-600">
          We will send a password reset link to the email address associated with your account.
        </p>
        {notification.message && (
          <div className={`mb-4 rounded-2xl px-4 py-3 text-sm ${notification.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
            {notification.message}
          </div>
        )}
        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              required
              className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
              placeholder="you@example.com"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center rounded-3xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? 'Sending reset link…' : 'Send reset link'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">
          Remembered your password?{' '}
          <Link to="/login" className="font-semibold text-amber-500 transition hover:text-amber-400">
            Sign in
          </Link>
        </p>
      </div>
    </PageShell>
  )
}

export default ForgotPassword
