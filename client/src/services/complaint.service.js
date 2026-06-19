import apiRequest from './api'

export const createComplaint = async (formData) => {
  return await apiRequest('/complaints', {
    method: 'POST',
    body: formData
  })
}

export const getMyComplaints = async (query = {}) => {
  const params = new URLSearchParams(query).toString()
  return await apiRequest(`/complaints/my-complaints${params ? `?${params}` : ''}`, {
    method: 'GET'
  })
}

export const getOfficerAssignedComplaints = async (query = {}) => {
  const params = new URLSearchParams(query).toString()
  return await apiRequest(`/complaints/officer/assigned${params ? `?${params}` : ''}`, {
    method: 'GET'
  })
}

export const getDepartments = async () => {
  return await apiRequest('/complaints/departments', {
    method: 'GET'
  })
}

export const getComplaintTypes = async () => {
  return await apiRequest('/complaints/types', {
    method: 'GET'
  })
}

export const reassignComplaint = async (complaintId, officerId, note) => {
  return await apiRequest(`/complaints/${complaintId}/reassign`, {
    method: 'PATCH',
    body: JSON.stringify({ officerId, note }),
    headers: {
      'Content-Type': 'application/json'
    }
  })
}
