import axios from 'axios'

const hostedApiUrl = 'https://smart-project-management-system-kbx7.onrender.com/api'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL
    || (import.meta.env.PROD ? hostedApiUrl : '/api'),
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('smartpm.token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export const api = {
  health: {
    check: async () => (await client.get('/health')).data,
  },
  auth: {
    login: async (credentials) => (await client.post('/auth/login', credentials)).data,
    register: async (details) => (await client.post('/auth/register', details)).data,
    currentUser: async () => (await client.get('/auth/me')).data,
  },
  projects: {
    list: async () => (await client.get('/projects')).data,
    get: async (projectId) => (await client.get(`/projects/${projectId}`)).data,
    create: async (details) => (await client.post('/projects', details)).data,
    update: async (projectId, updates) => (await client.patch(`/projects/${projectId}`, updates)).data,
    delete: async (projectId) => client.delete(`/projects/${projectId}`),
  },
  tasks: {
    list: async (params) => (await client.get('/tasks', { params })).data,
    get: async (taskId) => (await client.get(`/tasks/${taskId}`)).data,
    create: async (details) => (await client.post('/tasks', details)).data,
    update: async (taskId, updates) => (await client.patch(`/tasks/${taskId}`, updates)).data,
    delete: async (taskId) => client.delete(`/tasks/${taskId}`),
  },
  team: {
    list: async () => (await client.get('/team')).data,
    create: async (details) => (await client.post('/team', details)).data,
    update: async (memberId, updates) => (await client.patch(`/team/${memberId}`, updates)).data,
    delete: async (memberId) => client.delete(`/team/${memberId}`),
  },
  reports: {
    summary: async () => (await client.get('/reports/summary')).data,
    notifications: async () => (await client.get('/reports/notifications')).data,
  },
}

export function getApiErrorMessage(error) {
  if (typeof error.response?.data?.error === 'string') {
    return error.response.data.error
  }

  if (!error.response) {
    return 'Could not reach the backend. Check that the backend server is running.'
  }

  return 'The request could not be completed. Please try again.'
}
