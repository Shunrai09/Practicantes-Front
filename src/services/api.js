import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach token from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cc_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('cc_user')
      localStorage.removeItem('cc_token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

/* ─── Auth ──────────────────────────────────────────── */
export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
}

/* ─── Asistencia ────────────────────────────────────── */
export const asistenciaService = {
  marcarEntrada: () => api.post('/asistencia/entrada'),
  marcarSalida: () => api.post('/asistencia/salida'),
  getMia: (params) => api.get('/asistencia/mia', { params }),
  getAll: (params) => api.get('/asistencia', { params }),
  getByArea: (area, params) => api.get(`/asistencia/area/${area}`, { params }),
  getHoy: () => api.get('/asistencia/hoy'),
}

/* ─── Ausencias ─────────────────────────────────────── */
export const ausenciaService = {
  crear: (data) => api.post('/ausencias', data),
  getMias: () => api.get('/ausencias/mias'),
  getAll: (params) => api.get('/ausencias', { params }),
  getByArea: (area) => api.get(`/ausencias/area/${area}`),
  aprobar: (id) => api.patch(`/ausencias/${id}/aprobar`),
  rechazar: (id) => api.patch(`/ausencias/${id}/rechazar`),
}

/* ─── Usuarios ──────────────────────────────────────── */
export const usuarioService = {
  getAll: () => api.get('/usuarios'),
  crear: (data) => api.post('/usuarios', data),
  actualizar: (id, data) => api.put(`/usuarios/${id}`, data),
  eliminar: (id) => api.delete(`/usuarios/${id}`),
  getByArea: (area) => api.get(`/usuarios/area/${area}`),
}

/* ─── Reportes ──────────────────────────────────────── */
export const reporteService = {
  resumen: (params) => api.get('/reportes/resumen', { params }),
  porUsuario: (userId, params) => api.get(`/reportes/usuario/${userId}`, { params }),
}

export default api
