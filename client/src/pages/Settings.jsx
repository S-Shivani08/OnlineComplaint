import { useEffect, useState } from 'react'
import PageShell from '../components/common/PageShell'
import { useTheme } from '../context/ThemeContext'
import { getCurrentUser, updateProfile } from '../services/auth.service'
import toast from 'react-hot-toast'

const Settings = () => {
  const { theme, toggleTheme } = useTheme()
  const [profile, setProfile] = useState({ name: '', email: '', phone: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getCurrentUser()
        setProfile({
          name: response.data.name || '',
          email: response.data.email || '',
          phone: response.data.phone || ''
        })
      } catch (error) {
        toast.error(error.message || 'Unable to load profile settings')
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  const handleChange = (event) => {
    setProfile((prev) => ({ ...prev, [event.target.name]: event.target.value }))
  }

  const handleSave = async (event) => {
    event.preventDefault()
    setSaving(true)

    try {
      const response = await updateProfile(profile)
      toast.success(response.message || 'Profile settings updated')
      localStorage.setItem('user', JSON.stringify({ ...JSON.parse(localStorage.getItem('user') || '{}'), ...response.data }))
    } catch (error) {
      toast.error(error.message || 'Unable to save settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageShell title="Settings" description="Configure your account and interface preferences.">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          <h2 className="mb-4 text-2xl font-semibold text-slate-900 dark:text-slate-100">Personal settings</h2>
          <form className="space-y-4" onSubmit={handleSave}>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Name
              <input
                name="name"
                value={profile.name}
                onChange={handleChange}
                disabled={loading || saving}
                className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email
              <input
                name="email"
                type="email"
                value={profile.email}
                onChange={handleChange}
                disabled={loading || saving}
                className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Phone
              <input
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                disabled={loading || saving}
                className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </label>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving settings…' : 'Save settings'}
            </button>
          </form>
        </section>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          <h2 className="mb-4 text-2xl font-semibold text-slate-900 dark:text-slate-100">Theme preferences</h2>
          <p className="mb-6 text-slate-600 dark:text-slate-300">Switch between light and dark display modes for the dashboard interface.</p>
          <div className="flex flex-col gap-4">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center justify-between rounded-full border border-slate-300 bg-slate-50 px-5 py-3 text-sm text-slate-900 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <span>{theme === 'dark' ? 'Dark mode enabled' : 'Light mode enabled'}</span>
              <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white dark:bg-slate-100 dark:text-slate-950">{theme}</span>
            </button>
          </div>
        </section>
      </div>
    </PageShell>
  )
}

export default Settings
