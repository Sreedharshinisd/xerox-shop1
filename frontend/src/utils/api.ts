import axios from 'axios'
import { getStoredAuth } from './auth'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: false,
})

api.interceptors.request.use((config) => {
  const token = getStoredAuth()?.token
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    }
  }
  return config
})

export default api

