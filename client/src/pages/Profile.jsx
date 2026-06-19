import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import PageShell from '../components/common/PageShell'
import { getCurrentUser, updatePassword } from '../services/auth.service'

const Profile = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await getCurrentUser()
        setUser(response.data)
      } catch (error) {
        toast.error(error.message || 'Unable to load profile')
        navigate('/login')
      } finally {
        setProfileLoading(false)
      }
    }

    fetchUser()
  }, [navigate])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await updatePassword(formData.currentPassword, formData.newPassword, formData.confirmPassword)
      toast.success(response.message || 'Password updated successfully')
      setFormData({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (error) {
      toast.error(error.message || 'Unable to update password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageShell
      title="My Profile"
      description="Review your account details and securely update your password."
    >
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          <h2 className="mb-4 text-2xl font-semibold text-slate-900 dark:text-slate-100">Account information</h2>
          {profileLoading ? (
            <p className="text-slate-600 dark:text-slate-300">Loading profile details…</p>
          ) : user ? (
            <div className="space-y-4 text-slate-700 dark:text-slate-200">
              <div>
                <h3 className="text-sm uppercase text-slate-500 dark:text-slate-400">Name</h3>
                <p className="text-lg font-medium text-slate-900 dark:text-slate-100">{user.name}</p>
              </div>
              <div>
                <h3 className="text-sm uppercase text-slate-500 dark:text-slate-400">Email</h3>
                <p className="text-lg font-medium text-slate-900 dark:text-slate-100">{user.email}</p>
              </div>
              <div>
                <h3 className="text-sm uppercase text-slate-500 dark:text-slate-400">Phone</h3>
                <p className="text-lg font-medium text-slate-900 dark:text-slate-100">{user.phone || 'Not provided'}</p>
              </div>
              <div>
                <h3 className="text-sm uppercase text-slate-500 dark:text-slate-400">Role</h3>
                <p className="text-lg font-medium text-slate-900 dark:text-slate-100">{user.role}</p>
              </div>
            </div>
          ) : (
            <p className="text-slate-600 dark:text-slate-300">Unable to load profile details.</p>
          )}
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          <h2 className="mb-4 text-2xl font-semibold text-slate-900 dark:text-slate-100">Security</h2>
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Current password
              <input
                name="currentPassword"
                type="password"
                value={formData.currentPassword}
                onChange={handleChange}
                disabled={loading}
                className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                placeholder="Enter current password"
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              New password
              <input
                name="newPassword"
                type="password"
                value={formData.newPassword}
                onChange={handleChange}
                disabled={loading}
                className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                placeholder="Enter new password"
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Confirm new password
              <input
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={loading}
                className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                placeholder="Confirm new password"
                required
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center rounded-3xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? 'Updating password…' : 'Update password'}
            </button>
          </form>
        </section>
      </div>
    </PageShell>
  )
}

export default Profile
