import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PageShell from '../components/common/PageShell'
import StatCard from '../components/common/StatCard'
import BarChart from '../components/common/BarChart'
import { getAdminAnalytics } from '../services/admin.service'

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadAnalytics = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getAdminAnalytics()
      setAnalytics(response.data)
    } catch (err) {
      setError(err.message || 'Unable to load system analytics.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnalytics()
  }, [])

  const statusItems = useMemo(() => {
    if (!analytics) return []
    return Object.entries(analytics.breakdowns.status).map(([label, value]) => ({ label, value }))
  }, [analytics])

  const priorityItems = useMemo(() => {
    if (!analytics) return []
    return Object.entries(analytics.breakdowns.priority).map(([label, value]) => ({ label, value }))
  }, [analytics])

  const departmentRows = useMemo(() => analytics?.breakdowns.department || [], [analytics])

  return (
    <PageShell
      title="Administrator Dashboard"
      description="Manage users, officers, and system-level workflows from one responsive admin interface."
    >
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-3">
          <StatCard label="Total complaints" value={analytics?.summary.totalComplaints ?? '—'} />
          <StatCard label="Total users" value={analytics?.summary.totalUsers ?? '—'} />
          <StatCard label="Total officers" value={analytics?.summary.totalOfficers ?? '—'} />
        </div>
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-950">Reports and exports</h2>
              <p className="text-sm text-slate-600">Open the full complaint reporting workspace to search, filter, paginate, and export datasets.</p>
            </div>
            <Link
              to="/admin/reports"
              className="inline-flex items-center justify-center rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
            >
              Open reports
            </Link>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-slate-950">Complaint status overview</h2>
              <p className="text-sm text-slate-600">See the system-wide status mix for complaint resolution.</p>
            </div>
            {loading ? (
              <p className="text-slate-600">Loading status analytics…</p>
            ) : error ? (
              <p className="text-rose-600">{error}</p>
            ) : (
              <BarChart items={statusItems.length ? statusItems : [{ label: 'No data', value: 1 }]} />
            )}
          </section>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-slate-950">Priority distribution</h2>
              <p className="text-sm text-slate-600">Track how many complaints require immediate attention.</p>
            </div>
            {loading ? (
              <p className="text-slate-600">Loading priority analytics…</p>
            ) : error ? (
              <p className="text-rose-600">{error}</p>
            ) : (
              <BarChart items={priorityItems.length ? priorityItems : [{ label: 'No data', value: 1 }]} />
            )}
          </section>
        </div>

        <section className="grid gap-6 xl:grid-cols-[0.7fr_0.3fr]">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-semibold text-slate-950">Department performance</h2>
                <p className="text-sm text-slate-600">Review which departments are receiving the most complaints.</p>
              </div>
            </div>
            {loading ? (
              <p className="text-slate-600">Loading department analytics…</p>
            ) : error ? (
              <p className="text-rose-600">{error}</p>
            ) : departmentRows.length === 0 ? (
              <p className="text-slate-600">No department-level metrics available yet.</p>
            ) : (
              <div className="overflow-hidden rounded-3xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Department</th>
                      <th className="px-5 py-4 font-semibold">Complaints</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {departmentRows.map((dept) => (
                      <tr key={dept._id}>
                        <td className="px-5 py-4 text-slate-900">{dept.name}</td>
                        <td className="px-5 py-4 text-slate-700">{dept.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="mb-4 text-2xl font-semibold text-slate-950">System alerts</h2>
            <div className="space-y-4 text-sm text-slate-700">
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="font-semibold text-slate-900">Monitor backlog</p>
                <p>Use the complaint status and priority summaries to identify bottlenecks and adjust team capacity.</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="font-semibold text-slate-900">Data-driven oversight</p>
                <p>Operations metrics help you prioritize department-level improvements and staffing decisions.</p>
              </div>
            </div>
          </section>
        </section>
      </div>
    </PageShell>
  )
}

export default AdminDashboard
