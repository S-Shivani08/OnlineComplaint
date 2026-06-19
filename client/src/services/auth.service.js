import apiRequest from './api'

export const login = async (email, password) => {
  return await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password }
  })
}

export const register = async (userData) => {
  return await apiRequest('/auth/register', {
    method: 'POST',
    body: userData
  })
}

export const forgotPassword = async (email) => {
  return await apiRequest('/auth/forgot-password', {
    method: 'POST',
    body: { email }
  })
}

export const resetPassword = async (token, password, confirmPassword) => {
  return await apiRequest(`/auth/reset-password/${token}`, {
    method: 'POST',
    body: { password, confirmPassword }
  })
}

export const getCurrentUser = async () => {
  return await apiRequest('/users/me', {
    method: 'GET'
  })
}

export const updatePassword = async (currentPassword, newPassword, confirmPassword) => {
  return await apiRequest('/users/update-password', {
    method: 'PATCH',
    body: { currentPassword, newPassword, confirmPassword }
  })
}

export const updateProfile = async (profile) => {
  return await apiRequest('/users/me', {
    method: 'PATCH',
    body: profile
  })
}

export const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}
