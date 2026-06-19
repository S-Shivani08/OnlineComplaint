import { useEffect, useMemo, useState } from 'react'
import PageShell from '../components/common/PageShell'
import ComplaintForm from '../components/complaints/ComplaintForm'
import ComplaintList from '../components/complaints/ComplaintList'
import StatCard from '../components/common/StatCard'
import BarChart from '../components/common/BarChart'
import { getMyComplaints } from '../services/complaint.service'

const Dashboard = () => {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadComplaints = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getMyComplaints({ limit: 12, sort: '-createdAt' })
      setComplaints(response.data || [])
    } catch (err) {
      setError(err.message || 'Unable to load complaints.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadComplaints()
  }, [])

  const stats = useMemo(() => {
    const summary = {
      total: complaints.length,
      open: 0,
      resolved: 0,
      highPriority: 0
    }
    const statusCounts = {}
    const priorityCounts = {}

    complaints.forEach((complaint) => {
      const status = complaint.status || 'PENDING'
      const priority = complaint.priority || 'MEDIUM'
      statusCounts[status] = (statusCounts[status] || 0) + 1
      priorityCounts[priority] = (priorityCounts[priority] || 0) + 1
      if (status !== 'RESOLVED' && status !== 'CLOSED') summary.open += 1
      if (status === 'RESOLVED') summary.resolved += 1
      if (priority === 'HIGH') summary.highPriority += 1
    })

    return { summary, statusCounts, priorityCounts }
  }, [complaints])

  const statusChartData = useMemo(
    () => Object.entries(stats.statusCounts).map(([label, value]) => ({ label, value })),
    [stats.statusCounts]
  )

  return (
    <PageShell
      title="Citizen Dashboard"
      description="Access your active grievances, lodge a new complaint, and review your latest case updates."
    >
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total complaints" value={stats.summary.total} />
          <StatCard label="Open issues" value={stats.summary.open} accent={stats.summary.open > 0 ? 'positive' : 'negative'} />
          <StatCard label="Resolved cases" value={stats.summary.resolved} accent={stats.summary.resolved > 0 ? 'positive' : 'negative'} />
          <StatCard label="High priority" value={stats.summary.highPriority} accent={stats.summary.highPriority > 0 ? 'negative' : 'positive'} />
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.65fr_0.35fr]">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-950">Complaint activity</h2>
                <p className="text-sm text-slate-600">Track status progress and recent case distribution.</p>
              </div>
            </div>
            {loading ? (
              <p className="text-slate-600">Loading activity…</p>
            ) : (
              <BarChart items={statusChartData.length ? statusChartData : [{ label: 'No data', value: 1 }]} />
            )}
          </section>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="mb-4 text-2xl font-semibold text-slate-950">Latest updates</h2>
            <div className="space-y-4">
              {loading ? (
                <p className="text-slate-600">Loading notifications…</p>
              ) : complaints.length === 0 ? (
                <p className="text-slate-600">No recent updates yet.</p>
              ) : (
                complaints.slice(0, 5).map((complaint) => (
                  <div key={complaint._id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-900">{complaint.complaintId}</p>
                    <p className="mt-1 text-sm text-slate-700">{complaint.title}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.24em] text-slate-500">Status: {complaint.status}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-950">Submit a new complaint</h2>
                <p className="text-sm text-slate-600">Choose the category, attach supporting media, and send your issue directly to the correct department.</p>
              </div>
            </div>
            <ComplaintForm onCreated={loadComplaints} />
          </section>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="mb-4 text-2xl font-semibold text-slate-950">Recent complaints</h2>
            {loading ? (
              <p className="text-slate-600">Loading complaints…</p>
            ) : error ? (
              <p className="text-rose-600">{error}</p>
            ) : (
              <ComplaintList complaints={complaints} />
            )}
          </section>
        </div>
      </div>
    </PageShell>
  )
}

export default Dashboard
