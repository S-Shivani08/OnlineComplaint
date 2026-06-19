import { useEffect, useMemo, useState } from 'react'
import { createComplaint, getComplaintTypes, getDepartments } from '../../services/complaint.service'

const priorities = [
  { label: 'Low', value: 'LOW' },
  { label: 'Medium', value: 'MEDIUM' },
  { label: 'High', value: 'HIGH' }
]

const ComplaintForm = ({ onCreated }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    department: '',
    complaintType: '',
    priority: 'MEDIUM',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    isAnonymous: false
  })
  const [departments, setDepartments] = useState([])
  const [types, setTypes] = useState([])
  const [loading, setLoading] = useState(false)
  const [notification, setNotification] = useState({ message: '', type: '' })

  useEffect(() => {
    const fetchLookups = async () => {
      try {
        const [deptResponse, typeResponse] = await Promise.all([getDepartments(), getComplaintTypes()])
        setDepartments(deptResponse.data || [])
        setTypes(typeResponse.data || [])
      } catch (error) {
        setNotification({ message: error.message || 'Unable to load form options.', type: 'error' })
      }
    }

    fetchLookups()
  }, [])

  const filteredComplaintTypes = useMemo(() => {
    if (!formData.department) {
      return types
    }
    return types.filter((type) => type.department?._id === formData.department)
  }, [types, formData.department])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleFileChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.files
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setNotification({ message: '', type: '' })

    const payload = new FormData()
    payload.append('title', formData.title)
    payload.append('description', formData.description)
    payload.append('department', formData.department)
    payload.append('complaintType', formData.complaintType)
    payload.append('priority', formData.priority)
    payload.append('address', formData.address)
    payload.append('city', formData.city)
    payload.append('state', formData.state)
    payload.append('postalCode', formData.postalCode)
    payload.append('isAnonymous', formData.isAnonymous)

    if (formData.images?.length) {
      Array.from(formData.images).forEach((file) => payload.append('images', file))
    }
    if (formData.documents?.length) {
      Array.from(formData.documents).forEach((file) => payload.append('documents', file))
    }

    try {
      const response = await createComplaint(payload)
      setNotification({ message: response.message || 'Complaint created successfully.', type: 'success' })
      setFormData({
        title: '',
        description: '',
        department: '',
        complaintType: '',
        priority: 'MEDIUM',
        address: '',
        city: '',
        state: '',
        postalCode: '',
        isAnonymous: false
      })
      if (onCreated) onCreated()
    } catch (error) {
      setNotification({ message: error.message || 'Unable to submit the complaint.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
      <div className="grid gap-6 lg:grid-cols-2">
        <label className="block text-sm text-slate-700">
          Complaint title
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
            placeholder="Briefly summarize the issue"
          />
        </label>

        <label className="block text-sm text-slate-700">
          Priority
          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
          >
            {priorities.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <label className="block text-sm text-slate-700">
          Department
          <select
            name="department"
            value={formData.department}
            onChange={handleChange}
            required
            className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
          >
            <option value="">Choose a department</option>
            {departments.map((department) => (
              <option key={department._id} value={department._id}>{department.name}</option>
            ))}
          </select>
        </label>

        <label className="block text-sm text-slate-700">
          Category
          <select
            name="complaintType"
            value={formData.complaintType}
            onChange={handleChange}
            required
            className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
          >
            <option value="">Select a category</option>
            {filteredComplaintTypes.map((type) => (
              <option key={type._id} value={type._id}>{type.name}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-sm text-slate-700">
        Detailed description
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
          rows={6}
          className="mt-2 w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
          placeholder="Describe the issue, location, and any supporting details"
        />
      </label>

      <div className="space-y-4 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
        <h3 className="text-base font-semibold text-slate-900">Location details</h3>
        <div className="grid gap-6 lg:grid-cols-2">
          <label className="block text-sm text-slate-700">
            Address
            <input
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              className="mt-2 w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
              placeholder="Street, building, area"
            />
          </label>
          <label className="block text-sm text-slate-700">
            City / town
            <input
              name="city"
              value={formData.city}
              onChange={handleChange}
              className="mt-2 w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
              placeholder="City or town"
            />
          </label>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <label className="block text-sm text-slate-700">
            State
            <input
              name="state"
              value={formData.state}
              onChange={handleChange}
              className="mt-2 w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
              placeholder="State / region"
            />
          </label>
          <label className="block text-sm text-slate-700">
            Postal code
            <input
              name="postalCode"
              value={formData.postalCode}
              onChange={handleChange}
              className="mt-2 w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-200"
              placeholder="Postal code"
            />
          </label>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <label className="inline-flex items-center gap-3 text-sm text-slate-700">
          <input
            name="isAnonymous"
            type="checkbox"
            checked={formData.isAnonymous}
            onChange={handleChange}
            className="h-5 w-5 rounded border-slate-300 text-amber-500 focus:ring-amber-400"
          />
          Submit anonymously
        </label>

        <div className="space-y-4">
          <label className="block text-sm text-slate-700">
            Attach images
            <input
              name="images"
              type="file"
              multiple
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleFileChange}
              className="mt-2 w-full text-sm text-slate-700"
            />
          </label>
          <label className="block text-sm text-slate-700">
            Attach PDF documents
            <input
              name="documents"
              type="file"
              multiple
              accept="application/pdf"
              onChange={handleFileChange}
              className="mt-2 w-full text-sm text-slate-700"
            />
          </label>
        </div>
      </div>

      {notification.message && (
        <div className={`rounded-2xl px-4 py-3 text-sm ${notification.type === 'success' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
          {notification.message}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center rounded-3xl bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? 'Submitting complaint…' : 'Submit complaint'}
      </button>
    </form>
  )
}

export default ComplaintForm
