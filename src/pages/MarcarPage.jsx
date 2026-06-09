import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { DoorOpen, DoorClosed, CheckCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { asistenciaService } from '../services/api.js'
import { Alert, Loading } from '../components/UI.jsx'
import Clock from '../components/Clock.jsx'
import dayjs from 'dayjs'

export default function MarcarPage() {
  const { user } = useAuth()
  const [registroHoy, setRegistroHoy] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)

  const fetchHoy = async () => {
    try {
      const res = await asistenciaService.getHoy()
      setRegistroHoy(res.data.registro)
    } catch {
      setRegistroHoy(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchHoy() }, [])

  const marcarEntrada = async () => {
    setActionLoading(true)
    try {
      const res = await asistenciaService.marcarEntrada()
      setRegistroHoy(res.data.registro)
      toast.success(`Entrada registrada: ${res.data.registro.entrada}`)
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'No se pudo registrar la entrada')
    } finally {
      setActionLoading(false)
    }
  }

  const marcarSalida = async () => {
    setActionLoading(true)
    try {
      const res = await asistenciaService.marcarSalida()
      setRegistroHoy(res.data.registro)
      toast.success(`Salida registrada: ${res.data.registro.salida}`)
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'No se pudo registrar la salida')
    } finally {
      setActionLoading(false)
    }
  }

  const tieneEntrada = !!registroHoy?.entrada
  const tieneSalida  = !!registroHoy?.salida

  const horas = () => {
    if (!tieneEntrada || !tieneSalida) return null
    const entrada = dayjs(`2000-01-01 ${registroHoy.entrada}`)
    const salida  = dayjs(`2000-01-01 ${registroHoy.salida}`)
    const diff    = salida.diff(entrada, 'minute')
    return `${Math.floor(diff / 60)}h ${diff % 60}min`
  }

  return (
    <div style={{ maxWidth: 520, margin: '0 auto' }}>
      {/* Clock card */}
      <div className="card" style={{ textAlign: 'center' }}>
        <Clock />

        <div className="divider" />

        {loading ? (
          <Loading text="Verificando asistencia..." />
        ) : (
          <>
            {tieneSalida ? (
              <div style={{ padding: '8px 0 4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'var(--green-700)', fontSize: '0.9rem', fontWeight: 600, marginBottom: 12 }}>
                  <CheckCircle size={20} />
                  Jornada completada
                </div>
                <div className="status-strip">
                  <span>Entrada: <strong>{registroHoy.entrada}</strong></span>
                  <span>Salida: <strong>{registroHoy.salida}</strong></span>
                  {horas() && <span>Total: <strong>{horas()}</strong></span>}
                </div>
              </div>
            ) : (
              <>
                <div className="mark-btn-group">
                  <button
                    className="mark-btn mark-btn-entrada"
                    onClick={marcarEntrada}
                    disabled={tieneEntrada || actionLoading}
                  >
                    <DoorOpen size={24} />
                    Marcar entrada
                  </button>

                  <button
                    className="mark-btn mark-btn-salida"
                    onClick={marcarSalida}
                    disabled={!tieneEntrada || actionLoading}
                  >
                    <DoorClosed size={24} />
                    Marcar salida
                  </button>
                </div>

                {tieneEntrada && !tieneSalida && (
                  <div className="status-strip" style={{ marginTop: 14 }}>
                    <span>Entrada registrada: <strong>{registroHoy.entrada}</strong></span>
                  </div>
                )}

                {!tieneEntrada && (
                  <p style={{ fontSize: '0.78rem', color: 'var(--ink-500)', marginTop: 14 }}>
                    No has marcado tu asistencia hoy
                  </p>
                )}
              </>
            )}
          </>
        )}
      </div>

      {/* Info card */}
      <div className="card" style={{ marginTop: 14 }}>
        <div className="card-header">
          <div>
            <div className="card-title">Información importante</div>
            <div className="card-subtitle">Normas de asistencia — {user?.area}</div>
          </div>
        </div>
        <ul style={{ paddingLeft: 18, fontSize: '0.82rem', color: 'var(--ink-700)', lineHeight: 2 }}>
          <li>Tu horario de entrada es <strong>{user?.horario_entrada?.slice(0, 5)}</strong>. Cualquier llegada posterior se registra como tardanza.</li>
          <li>Tu horario de salida es <strong>{user?.horario_salida?.slice(0, 5)}</strong>.</li>
          <li>Días de trabajo: <strong>{user?.dias_trabajo?.split(',').join(', ')}</strong>.</li>
          <li>Si no puedes asistir, registra tu ausencia desde <strong>"Mis ausencias"</strong> con al menos 7 días de antelación.</li>
        </ul>
      </div>
    </div>
  )
}
