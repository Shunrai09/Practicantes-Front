import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LogIn, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { authService } from '../services/api.js'
import { Alert } from '../components/UI.jsx'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await authService.login(form.email, form.password)
      login(res.data.usuario, res.data.token)
      toast.success(`Bienvenido, ${res.data.usuario.nombre}`)
      const rol = res.data.usuario.rol
      if (rol === 'jefe') navigate('/equipo')
      else if (rol === 'admin') navigate('/dashboard')
      else navigate('/')
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Credenciales incorrectas. Verifica tu email y contraseña.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Brand */}
        <div className="login-brand">Cardenas<span>Corp</span></div>
        <div className="login-tagline">Sistema de control de asistencia de practicantes</div>

        {error && (
          <Alert type="danger" onClose={() => setError('')}>{error}</Alert>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Correo electrónico</label>
            <input
              type="email"
              className="form-input"
              placeholder="usuario@cardenascorp.pe"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPass ? 'text' : 'password'}
                className="form-input"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                style={{ paddingRight: 38 }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{
                  position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-500)', padding: 0
                }}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            disabled={loading}
            style={{ marginTop: 4 }}
          >
            {loading ? <div className="spinner" style={{ width: 16, height: 16 }} /> : <LogIn size={16} />}
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>

        <div className="divider" />
        <div style={{ fontSize: '0.72rem', color: 'var(--ink-500)', lineHeight: 1.8 }}>
          <strong style={{ color: 'var(--ink-700)' }}>Cuentas de prueba:</strong><br />
          ana@cardenascorp.pe · 1234 (Practicante)<br />
          carlos@cardenascorp.pe · jefe1 (Jefe)<br />
          admin@cardenascorp.pe · admin123 (Admin)
        </div>
      </div>
    </div>
  )
}
