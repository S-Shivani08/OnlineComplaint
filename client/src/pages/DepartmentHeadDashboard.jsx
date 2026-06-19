import { useEffect, useMemo, useState } from 'react'
import PageShell from '../components/common/PageShell'
import StatCard from '../components/common/StatCard'
import BarChart from '../components/common/BarChart'
import { getAdminAnalytics } from '../services/admin.service'

const DepartmentHeadDashboard = () => {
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
      setError(err.message || 'Unable to load department analytics.')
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

  const departmentRows = useMemo(() => {
    return analytics?.breakdowns.department || []
  }, [analytics])

  return (
    <PageShell
      title="Department Head Dashboard"
      description="Monitor complaint flow, assignment health, and department-wide resolution progress."
    >
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-3">
          <StatCard label="Total complaints" value={analytics?.summary.totalComplaints ?? '—'} />
          <StatCard label="Total officers" value={analytics?.summary.totalOfficers ?? '—'} />
          <StatCard label="Total users" value={analytics?.summary.totalUsers ?? '—'} />
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.65fr_0.35fr]">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-950">Department health</h2>
                <p className="text-sm text-slate-600">Current complaint breakdown by status.</p>
              </div>
            </div>
            {loading ? (
              <p className="text-slate-600">Loading analytics…</p>
            ) : error ? (
              <p className="text-rose-600">{error}</p>
            ) : (
              <BarChart items={statusItems.length ? statusItems : [{ label: 'No data yet', value: 1 }]} />
            )}
          </section>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="mb-4 text-2xl font-semibold text-slate-950">Key insights</h2>
            <p className="text-sm text-slate-600">Use these measures to guide officer assignments and review high-priority work.</p>
            <div className="mt-6 space-y-4">
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="font-semibold text-slate-900">Assignment readiness</p>
                <p className="text-slate-600">Track how many complaints are pending or assigned in the department.</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="font-semibold text-slate-900">Team coordination</p>
                <p className="text-slate-600">Monitor department activity and intervene where resolution is delayed.</p>
              </div>
            </div>
          </section>
        </div>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-slate-950">Department complaint distribution</h2>
              <p className="text-sm text-slate-600">Review how complaints are spread across departments.</p>
            </div>
          </div>
          {loading ? (
            <p className="text-slate-600">Loading department summary…</p>
          ) : error ? (
            <p className="text-rose-600">{error}</p>
          ) : departmentRows.length === 0 ? (
            <p className="text-slate-600">No department analytics available yet.</p>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Department</th>
                    <th className="px-5 py-4 font-semibold">Complaint count</th>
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
        </section>
      </div>
    </PageShell>
  )
}

export default DepartmentHeadDashboard
