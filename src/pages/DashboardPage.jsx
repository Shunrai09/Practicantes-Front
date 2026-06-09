import { useState, useEffect } from 'react'
import { asistenciaService, ausenciaService } from '../services/api.js'
import { Loading, EstadoBadge, Avatar, Badge } from '../components/UI.jsx'
import { AlertTriangle, TrendingUp } from 'lucide-react'
import dayjs from 'dayjs'

export default function DashboardPage() {
  const [hoy, setHoy]         = useState([])
  const [ausencias, setAusencias] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      asistenciaService.getHoy(),
      ausenciaService.getAll({ limite: 50 }),
    ])
      .then(([hRes, aRes]) => {
        setHoy(hRes.data.registros || [])
        setAusencias(aRes.data.ausencias || [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const presentes      = hoy.filter((r) => r.entrada).length
  const pendAprobacion = ausencias.filter((a) => a.aprobado === null).length
  const aprobadas      = ausencias.filter((a) => a.aprobado === 1).length

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Dashboard</h1>
          <p>{dayjs().format('dddd D [de] MMMM [de] YYYY')}</p>
        </div>
      </div>

      <div className="metric-grid">
        <div className="metric-card green">
          <div className="metric-label">Presentes hoy</div>
          <div className="metric-value">{loading ? '—' : presentes}</div>
        </div>
        <div className="metric-card red">
          <div className="metric-label">Ausentes hoy</div>
          <div className="metric-value">{loading ? '—' : Math.max(0, hoy.length - presentes)}</div>
        </div>
        <div className="metric-card amber">
          <div className="metric-label">Ausencias sin aprobar</div>
          <div className="metric-value">{loading ? '—' : pendAprobacion}</div>
        </div>
        <div className="metric-card green">
          <div className="metric-label">Ausencias aprobadas</div>
          <div className="metric-value">{loading ? '—' : aprobadas}</div>
        </div>
      </div>

      {/* Alerta ausencias pendientes */}
      {!loading && pendAprobacion > 0 && (
        <div className="card" style={{ borderColor: '#FDE68A', marginBottom: 14 }}>
          <div className="card-header">
            <AlertTriangle size={16} style={{ color: 'var(--amber-700)' }} />
            <div className="card-title" style={{ color: 'var(--amber-700)' }}>Ausencias pendientes de aprobación</div>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Practicante</th><th>Fecha ausencia</th><th>Área</th></tr></thead>
              <tbody>
                {ausencias
                  .filter((a) => a.aprobado === null)
                  .map((a) => (
                    <tr key={a.id}>
                      <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Avatar name={a.usuario?.nombre} role="practicante" size="sm" />{a.usuario?.nombre}</div></td>
                      <td>{dayjs(a.fecha).format('DD/MM/YYYY')}</td>
                      <td>{a.usuario?.area}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Asistencia de hoy */}
      <div className="card">
        <div className="card-header">
          <TrendingUp size={16} style={{ color: 'var(--blue-700)' }} />
          <div>
            <div className="card-title">Asistencia de hoy</div>
            <div className="card-subtitle">{dayjs().format('DD/MM/YYYY')}</div>
          </div>
        </div>

        {loading ? <Loading /> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Practicante</th><th>Área</th><th>Estado</th><th>Entrada</th><th>Salida</th></tr></thead>
              <tbody>
                {hoy.map((r) => (
                  <tr key={r.id || r.usuario_id}>
                    <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Avatar name={r.usuario?.nombre} role="practicante" size="sm" />{r.usuario?.nombre}</div></td>
                    <td>{r.usuario?.area}</td>
                    <td><EstadoBadge estado={r.entrada ? 'presente' : 'ausente'} /></td>
                    <td>{r.entrada || '—'}</td>
                    <td>{r.salida || '—'}</td>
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
