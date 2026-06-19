import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageShell from '../components/common/PageShell'
import { getDepartments, getComplaintTypes } from '../services/complaint.service'
import { getAdminReports, downloadAdminReport } from '../services/admin.service'

const statuses = ['PENDING', 'VERIFIED', 'ASSIGNED', 'FIELD_VISIT_SCHEDULED', 'INSPECTION_COMPLETED', 'WORK_IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED']
const priorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
const sortOptions = [
  { label: 'Newest first', value: '-createdAt' },
  { label: 'Oldest first', value: 'createdAt' },
  { label: 'Status', value: 'status' },
  { label: 'Priority', value: 'priority' },
  { label: 'Complaint ID', value: 'complaintId' }
]

const AdminReports = () => {
  const [filters, setFilters] = useState({
    search: '',
    complaintId: '',
    status: '',
    priority: '',
    department: '',
    category: '',
    user: '',
    startDate: '',
    endDate: '',
    sort: '-createdAt',
    page: 1,
    limit: 20
  })
  const [departments, setDepartments] = useState([])
  const [categories, setCategories] = useState([])
  const [reports, setReports] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchFilters = async () => {
    try {
      const [departmentRes, categoryRes] = await Promise.all([getDepartments(), getComplaintTypes()])
      setDepartments(departmentRes.data)
      setCategories(categoryRes.data)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchReports = async (pageOverride) => {
    setLoading(true)
    setError('')
    try {
      const query = {
        ...filters,
        page: pageOverride || filters.page,
        limit: filters.limit
      }
      const response = await getAdminReports(query)
      setReports(response.data)
      setPagination(response.pagination)
    } catch (err) {
      setError(err.message || 'Unable to load report data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFilters()
    fetchReports(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleFilterChange = (field) => (event) => {
    const value = event.target.value
    setFilters((prev) => ({ ...prev, [field]: value, page: 1 }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    await fetchReports(1)
  }

  const handlePageChange = async (newPage) => {
    setFilters((prev) => ({ ...prev, page: newPage }))
    await fetchReports(newPage)
  }

  const handleExport = async (format) => {
    setLoading(true)
    setError('')
    try {
      const query = { ...filters, page: undefined, limit: undefined }
      const { blob, filename } = await downloadAdminReport(query, format)
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      setError(err.message || 'Export failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageShell
      title="Complaint Reports"
      description="Search and filter complaint records, then export paginated results to PDF or Excel."
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">Reports panel</h2>
            <p className="text-sm text-slate-600">Filter by complaint, department, category, user, dates, and export the current dataset.</p>
          </div>
          <Link
            to="/admin"
            className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-slate-100 px-4 py-2 text-sm text-slate-900 transition hover:bg-slate-200"
          >
            Back to dashboard
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-3">
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">Quick search</label>
            <input
              type="text"
              value={filters.search}
              onChange={handleFilterChange('search')}
              placeholder="Complaint ID, title, description"
              className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400"
            />
          </div>
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">User</label>
            <input
              type="text"
              value={filters.user}
              onChange={handleFilterChange('user')}
              placeholder="User name, email, or id"
              className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400"
            />
          </div>
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">Complaint ID</label>
            <input
              type="text"
              value={filters.complaintId}
              onChange={handleFilterChange('complaintId')}
              placeholder="Exact or partial complaint ID"
              className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400"
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">Status</label>
            <select
              value={filters.status}
              onChange={handleFilterChange('status')}
              className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400"
            >
              <option value="">All statuses</option>
              {statuses.map((option) => (
                <option key={option} value={option}>{option.replace(/_/g, ' ')}</option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">Priority</label>
            <select
              value={filters.priority}
              onChange={handleFilterChange('priority')}
              className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400"
            >
              <option value="">All priorities</option>
              {priorities.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">Department</label>
            <select
              value={filters.department}
              onChange={handleFilterChange('department')}
              className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400"
            >
              <option value="">All departments</option>
              {departments.map((dept) => (
                <option key={dept._id} value={dept._id}>{dept.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">Category</label>
            <select
              value={filters.category}
              onChange={handleFilterChange('category')}
              className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400"
            >
              <option value="">All categories</option>
              {categories.map((type) => (
                <option key={type._id} value={type._id}>{type.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">Date range</label>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="date"
                value={filters.startDate}
                onChange={handleFilterChange('startDate')}
                className="rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400"
              />
              <input
                type="date"
                value={filters.endDate}
                onChange={handleFilterChange('endDate')}
                className="rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">Sort by</label>
            <select
              value={filters.sort}
              onChange={handleFilterChange('sort')}
              className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-3 lg:col-span-3">
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                Apply filters
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilters((prev) => ({
                    ...prev,
                    search: '',
                    complaintId: '',
                    status: '',
                    priority: '',
                    department: '',
                    category: '',
                    user: '',
                    startDate: '',
                    endDate: '',
                    page: 1
                  }))
                  fetchReports(1)
                }}
                className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
              >
                Reset filters
              </button>
              <button
                type="button"
                onClick={() => handleExport('excel')}
                className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Export Excel
              </button>
              <button
                type="button"
                onClick={() => handleExport('pdf')}
                className="inline-flex items-center justify-center rounded-full border border-slate-900 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
              >
                Export PDF
              </button>
            </div>
          </div>
        </form>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-slate-950">Complaints</h2>
            {pagination && (
              <p className="text-sm text-slate-600">Showing {reports.length} of {pagination.total} complaints</p>
            )}
          </div>

          {loading ? (
            <p className="text-slate-600">Loading complaints…</p>
          ) : error ? (
            <p className="text-rose-600">{error}</p>
          ) : reports.length === 0 ? (
            <p className="text-slate-600">No complaints match the current filters.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">ID</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-4 py-3 font-semibold">Department</th>
                    <th className="px-4 py-3 font-semibold">User</th>
                    <th className="px-4 py-3 font-semibold">Priority</th>
                    <th className="px-4 py-3 font-semibold">Assigned Officer</th>
                    <th className="px-4 py-3 font-semibold">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {reports.map((complaint) => (
                    <tr key={complaint._id}>
                      <td className="px-4 py-3 text-slate-900">{complaint.complaintId}</td>
                      <td className="px-4 py-3 text-slate-700">{complaint.status.replace(/_/g, ' ')}</td>
                      <td className="px-4 py-3 text-slate-700">{complaint.complaintType?.name || 'N/A'}</td>
                      <td className="px-4 py-3 text-slate-700">{complaint.department?.name || 'N/A'}</td>
                      <td className="px-4 py-3 text-slate-700">{complaint.user?.name || complaint.user?.email || 'Anonymous'}</td>
                      <td className="px-4 py-3 text-slate-700">{complaint.priority}</td>
                      <td className="px-4 py-3 text-slate-700">{complaint.assignedOfficer?.name || 'Unassigned'}</td>
                      <td className="px-4 py-3 text-slate-700">{new Date(complaint.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pagination && pagination.pages > 1 && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
              <div className="text-sm text-slate-600">Page {pagination.page} of {pagination.pages}</div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </PageShell>
  )
}

export default AdminReports
