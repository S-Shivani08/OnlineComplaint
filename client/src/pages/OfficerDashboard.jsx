import { useEffect, useMemo, useState } from 'react'
import PageShell from '../components/common/PageShell'
import StatCard from '../components/common/StatCard'
import BarChart from '../components/common/BarChart'
import { getOfficerAssignedComplaints } from '../services/complaint.service'

const OfficerDashboard = () => {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadAssigned = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await getOfficerAssignedComplaints({ limit: 15, sort: '-updatedAt' })
      setComplaints(response.data || [])
    } catch (err) {
      setError(err.message || 'Unable to load assigned cases.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAssigned()
  }, [])

  const summary = useMemo(() => {
    const totals = {
      assigned: complaints.length,
      pending: 0,
      inProgress: 0,
      urgent: 0
    }

    complaints.forEach((complaint) => {
      if (complaint.status === 'PENDING' || complaint.status === 'ASSIGNED') totals.pending += 1
      if (complaint.status === 'WORK_IN_PROGRESS' || complaint.status === 'FIELD_VISIT_SCHEDULED' || complaint.status === 'INSPECTION_COMPLETED') totals.inProgress += 1
      if (complaint.priority === 'HIGH') totals.urgent += 1
    })

    return totals
  }, [complaints])

  const statusItems = useMemo(() => {
    const statusCounts = {}
    complaints.forEach((complaint) => {
      const status = complaint.status || 'PENDING'
      statusCounts[status] = (statusCounts[status] || 0) + 1
    })
    return Object.entries(statusCounts).map(([label, value]) => ({ label, value }))
  }, [complaints])

  return (
    <PageShell
      title="Officer Dashboard"
      description="Monitor your active assignments, update case progress, and stay on top of high-priority investigations."
    >
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-3">
          <StatCard label="Assigned cases" value={summary.assigned} />
          <StatCard label="Pending actions" value={summary.pending} accent={summary.pending > 0 ? 'negative' : 'positive'} />
          <StatCard label="Urgent complaints" value={summary.urgent} accent={summary.urgent > 0 ? 'negative' : 'positive'} />
        </div>

        <div className="grid gap-6 lg:grid-cols-[0.65fr_0.35fr]">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-950">Assigned case distribution</h2>
                <p className="text-sm text-slate-600">Status breakdown for your current workload.</p>
              </div>
            </div>
            {loading ? (
              <p className="text-slate-600">Loading assignment data…</p>
            ) : (
              <BarChart items={statusItems.length ? statusItems : [{ label: 'No assigned cases', value: 1 }]} />
            )}
          </section>

          <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="mb-4 text-2xl font-semibold text-slate-950">Quick actions</h2>
            <div className="space-y-4 text-sm text-slate-700">
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="font-semibold text-slate-900">Stay focused</p>
                <p>Prioritize pending assignments and keep your inspections on schedule.</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="font-semibold text-slate-900">High priority cases</p>
                <p>Resolve urgent complaints quickly to reduce escalation and follow up faster.</p>
              </div>
            </div>
          </section>
        </div>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold text-slate-950">Assigned complaints</h2>
              <p className="text-sm text-slate-600">Review the latest complaints assigned to you and track progress.</p>
            </div>
          </div>

          {loading ? (
            <p className="text-slate-600">Loading assigned complaints…</p>
          ) : error ? (
            <p className="text-rose-600">{error}</p>
          ) : complaints.length === 0 ? (
            <p className="text-slate-600">No assigned complaints found.</p>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Complaint</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 font-semibold">Priority</th>
                    <th className="px-5 py-4 font-semibold">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {complaints.map((complaint) => (
                    <tr key={complaint._id}>
                      <td className="px-5 py-4 text-slate-900">{complaint.complaintId}</td>
                      <td className="px-5 py-4 uppercase text-slate-700">{complaint.status}</td>
                      <td className="px-5 py-4 uppercase text-slate-700">{complaint.priority}</td>
                      <td className="px-5 py-4 text-slate-500">{new Date(complaint.createdAt).toLocaleDateString()}</td>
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

export default OfficerDashboard
