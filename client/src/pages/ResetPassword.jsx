import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import PageShell from '../components/common/PageShell'
import { resetPassword } from '../services/auth.service'

const ResetPassword = () => {
  const { token } = useParams()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ password: '', confirmPassword: '' })
  const [status, setStatus] = useState({ message: '', type: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setStatus({ message: '', type: '' })

    try {
      const response = await resetPassword(token, formData.password, formData.confirmPassword)
      setStatus({ message: response.message || 'Password reset successfully.', type: 'success' })
      setFormData({ password: '', confirmPassword: '' })
      setTimeout(() => {
        navigate('/login')
      }, 1400)
    } catch (error) {
      setStatus({ message: error.message || 'Unable to reset password. Please try again.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageShell
      title="Reset Password"
      description="Create a new password using the secure reset link from your email."
    >
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
        <p className="mb-6 text-slate-600">
          Set a new password for your account. Once completed, you will be redirected back to login.
        </p>

        {status.message && (
          <div className={`mb-4 rounded-2xl px-4 py-3 text-sm ${status.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
            {status.message}
          </div>
        )}

        <form className="space-y-5" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-700">
            New password
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              required
              className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
              placeholder="Enter new password"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Confirm password
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              disabled={loading}
              required
              className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
              placeholder="Confirm new password"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center rounded-3xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? 'Resetting password…' : 'Reset password'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Return to{' '}
          <Link to="/login" className="font-semibold text-amber-500 transition hover:text-amber-400">
            Login
          </Link>
        </p>
      </div>
    </PageShell>
  )
}

export default ResetPassword
