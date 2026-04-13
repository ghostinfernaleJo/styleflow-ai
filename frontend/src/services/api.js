import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('sf_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(r => r, err => {
  if (err.response?.status === 401) {
    localStorage.removeItem('sf_token')
    window.location.href = '/login'
  }
  return Promise.reject(err)
})

export const authAPI = {
  register:    (email, password, name) =>
    api.post('/auth/register', { email, password, name }),
  login:       (email, password) =>
    api.post('/auth/login', { email, password }),
  me:          () => api.get('/auth/me'),
  uploadPhoto: (file) => {
    const fd = new FormData(); fd.append('file', file)
    return api.post('/auth/profile-photo', fd)
  },
}

export const clientsAPI = {
  list:          () => api.get('/clients/'),
  create:        (data) => api.post('/clients/', data),
  update:        (id, data) => api.put(`/clients/${id}`, data),
  delete:        (id) => api.delete(`/clients/${id}`),
  uploadLogo:    (id, role, file) => {
    const fd = new FormData(); fd.append('file', file)
    return api.post(`/clients/${id}/logo?role=${role}`, fd)
  },
  uploadFont:    (id, role, file) => {
    const fd = new FormData(); fd.append('file', file)
    return api.post(`/clients/${id}/font?font_role=${role}`, fd)
  },
  updatePrompt:  (id, prompt) =>
    api.put(`/clients/${id}/prompt`, { prompt }),
  promptHistory: (id) => api.get(`/clients/${id}/prompt-history`),
}

export const analyzeAPI = {
  analyzeVisual: (file) => {
    const fd = new FormData(); fd.append('file', file)
    return api.post('/analyze-visual/analyze', fd)
  },
  validatePhoto: (file) => {
    const fd = new FormData(); fd.append('file', file)
    return api.post('/analyze-visual/validate-photo', fd)
  },
}

export const reversePromptAPI = {
  analyze: (clientId, files) => {
    const fd = new FormData()
    files.forEach(f => fd.append('files', f))
    return api.post(`/reverse-prompt/${clientId}/analyze`, fd)
  },
  references: (clientId) =>
    api.get(`/reverse-prompt/${clientId}/references`),
}

export const carouselAPI = {
  analyzeTemplate: (files) => {
    const fd = new FormData()
    files.forEach(f => fd.append('files', f))
    return api.post('/carousel/analyze-template', fd)
  },
  parseBrief:    (text)     =>
    api.post('/carousel/parse-brief',    { brief_text: text }),
  generateBrief: (data)     =>
    api.post('/carousel/generate-brief', data),
  saveTemplate:  (data)     =>
    api.post('/carousel/templates',      data),
  listTemplates: (clientId) =>
    api.get('/carousel/templates', { params: { client_id: clientId } }),
}

export const jobsAPI = {
  create:    (data) => api.post('/jobs/', data),
  list:      (params = {}) => api.get('/jobs/', { params }),
  get:       (id) => api.get(`/jobs/${id}`),
  duplicate: (jobId, newSubject) =>
    api.post('/jobs/duplicate', { job_id: jobId, new_subject: newSubject }),
  annotate:  (id, annotation) =>
    api.patch(`/jobs/${id}/annotation`, null, { params: { annotation } }),
}

export const projectsAPI = {
  listByClient: (clientId) =>
    api.get('/projects', { params: { client_id: clientId } }),
  create: (data) => api.post('/projects', data),
  delete: (id)   => api.delete(`/projects/${id}`),
}

export const editorialAPI = {
  parse: (file) => {
    const fd = new FormData(); fd.append('file', file)
    return api.post('/editorial/import/parse', fd)
  },
  confirmImport: (tasks) =>
    api.post('/editorial/import/confirm', { tasks }),
  list:   (params = {}) => api.get('/editorial/tasks', { params }),
  today:  () => api.get('/editorial/tasks/today'),
  update: (id, data) =>
    api.patch(`/editorial/tasks/${id}`, null, { params: data }),
}

export const chatAPI = {
  interact: (messages) => api.post('/chat/interact', { messages })
}

export const avatarsAPI = {
  list: () => api.get('/avatars/'),
  create: (name, file) => {
    const fd = new FormData()
    fd.append('name', name)
    fd.append('file', file)
    return api.post('/avatars/', fd)
  },
  delete: (id) => api.delete(`/avatars/${id}`),
}

export default api
