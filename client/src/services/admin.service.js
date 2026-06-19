import apiRequest from './api'

export const getAdminAnalytics = async () => {
  return await apiRequest('/admin/analytics', {
    method: 'GET'
  })
}

export const getAdminReports = async (query = {}) => {
  const params = new URLSearchParams(query).toString()
  return await apiRequest(`/admin/reports${params ? `?${params}` : ''}`, {
    method: 'GET'
  })
}

export const downloadAdminReport = async (query = {}, format = 'excel') => {
  const token = localStorage.getItem('token')
  const params = new URLSearchParams({ ...query, format }).toString()
  const response = await fetch(`${process.env.VITE_API_URL || 'http://localhost:5000/api'}/admin/reports?${params}`, {
    headers: {
      Authorization: token ? `Bearer ${token}` : ''
    }
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(errorText || 'Report download failed.')
  }

  const blob = await response.blob()
  const disposition = response.headers.get('content-disposition') || ''
  const filenameMatch = disposition.match(/filename="?([^";]+)"?/) || []
  const filename = filenameMatch[1] || `complaint-report.${format === 'pdf' ? 'pdf' : 'xlsx'}`

  return { blob, filename }
}
