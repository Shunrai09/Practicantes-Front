import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { PlusCircle, CalendarX } from 'lucide-react'
import { ausenciaService } from '../services/api.js'
import { EmptyState, Loading, Alert, Badge } from '../components/UI.jsx'
import dayjs from 'dayjs'
import 'dayjs/locale/es'
dayjs.locale('es')

const today        = () => dayjs().format('YYYY-MM-DD')
const minAusencia  = () => dayjs().add(7, 'day').format('YYYY-MM-DD')

export default function AusenciasPage() {
  const [ausencias, setAusencias] = useState([])
  const [loading, setLoading]     = useState(true)
  const [showForm, setShowForm]   = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ fecha: minAusencia(), motivo: '' })

  const fetchAusencias = async () => {
    try {
      const res = await ausenciaService.getMias()
      setAusencias(res.data.ausencias)
    } catch {
      setAusencias([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAusencias() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.motivo.trim()) { toast.error('El motivo es obligatorio'); return }
    if (dayjs(form.fecha).diff(dayjs(today()), 'day') < 7) {
      toast.error('Debes comunicar la ausencia con al menos 7 días de antelación')
      return
    }
    setSubmitting(true)
    try {
      await ausenciaService.crear(form)
      toast.success('Ausencia registrada. Pendiente de aprobación por tu jefe.')
      setForm({ fecha: minAusencia(), motivo: '' })
      setShowForm(false)
      fetchAusencias()
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error al registrar la ausencia')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Mis ausencias</h1>
          <p>Comunica inasistencias con al menos 7 días de antelación</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          <PlusCircle size={15} />
          Registrar ausencia
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div className="card-header">
            <CalendarX size={16} style={{ color: 'var(--blue-700)' }} />
            <div className="card-title">Nueva ausencia</div>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Fecha de ausencia</label>
              <input
                type="date"
                className="form-input"
                value={form.fecha}
                min={minAusencia()}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Motivo</label>
              <textarea
                className="form-textarea"
                placeholder="Describe el motivo de tu inasistencia..."
                value={form.motivo}
                onChange={(e) => setForm({ ...form, motivo: e.target.value })}
                required
              />
            </div>
            <Alert type="info">
              La ausencia debe comunicarse con al menos 7 días de antelación. Será revisada por tu jefe de área.
            </Alert>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? <div className="spinner" style={{ width: 14, height: 14 }} /> : <PlusCircle size={14} />}
                Registrar
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancelar</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div className="card-title">Historial de ausencias</div>
        </div>
        {loading ? (
          <Loading />
        ) : ausencias.length === 0 ? (
          <EmptyState icon={CalendarX} message="No tienes ausencias registradas" />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Motivo</th>
                  <th>Estado</th>
                  <th>Aprobado por</th>
                </tr>
              </thead>
              <tbody>
                {ausencias.map((a) => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 500 }}>{dayjs(a.fecha).format('DD/MM/YYYY')}</td>
                    <td
                      style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                      title={a.motivo}
                    >
                      {a.motivo}
                    </td>
                    <td>
                      {a.aprobado === null
                        ? <Badge variant="blue">En revisión</Badge>
                        : a.aprobado
                          ? <Badge variant="green">Aprobado</Badge>
                          : <Badge variant="red">Rechazado</Badge>}
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--gray-600)' }}>
                      {a.jefe_nombre || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
