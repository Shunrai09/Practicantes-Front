import { useState, useEffect } from 'react'
import { asistenciaService } from '../services/api.js'
import { EmptyState, Loading, EstadoBadge } from '../components/UI.jsx'
import { CalendarDays } from 'lucide-react'
import dayjs from 'dayjs'
import 'dayjs/locale/es'
dayjs.locale('es')

const fmtDate  = (d) => dayjs(d).format('ddd DD/MM/YYYY')
const fmtHoras = (entrada, salida) => {
  if (!entrada || !salida) return '—'
  const diff = dayjs(`2000-01-01 ${salida}`).diff(dayjs(`2000-01-01 ${entrada}`), 'minute')
  return `${Math.floor(diff / 60)}h ${diff % 60}m`
}

export default function HistorialPage() {
  const [registros, setRegistros] = useState([])
  const [loading, setLoading]     = useState(true)
  const [mes, setMes]             = useState(dayjs().format('YYYY-MM'))

  useEffect(() => {
    setLoading(true)
    asistenciaService.getMia({ mes })
      .then((res) => setRegistros(res.data.registros))
      .catch(() => setRegistros([]))
      .finally(() => setLoading(false))
  }, [mes])

  const totalHoras = registros.reduce((acc, r) => {
    if (!r.entrada || !r.salida) return acc
    return acc + dayjs(`2000-01-01 ${r.salida}`).diff(dayjs(`2000-01-01 ${r.entrada}`), 'minute')
  }, 0)

  const presentes = registros.filter((r) => r.entrada).length

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Mi historial</h1>
          <p>Registro mensual de asistencias</p>
        </div>
        <div>
          <input
            type="month"
            className="form-input"
            value={mes}
            onChange={(e) => setMes(e.target.value)}
            style={{ width: 160 }}
          />
        </div>
      </div>

      {/* Métricas del mes */}
      <div className="metric-grid">
        <div className="metric-card blue">
          <div className="metric-label">Días presentes</div>
          <div className="metric-value">{presentes}</div>
        </div>
        <div className="metric-card green">
          <div className="metric-label">Horas trabajadas</div>
          <div className="metric-value">{Math.floor(totalHoras / 60)}h</div>
        </div>
        <div className="metric-card ink">
          <div className="metric-label">Registros totales</div>
          <div className="metric-value">{registros.length}</div>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <Loading />
        ) : registros.length === 0 ? (
          <EmptyState icon={CalendarDays} message="Sin registros para este mes" />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Entrada</th>
                  <th>Salida</th>
                  <th>Horas</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {registros.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 500 }}>{fmtDate(r.fecha)}</td>
                    <td>{r.entrada || '—'}</td>
                    <td>{r.salida || '—'}</td>
                    <td style={{ fontVariantNumeric: 'tabular-nums' }}>{fmtHoras(r.entrada, r.salida)}</td>
                    <td>
                      <EstadoBadge estado={r.entrada ? (r.tardanza ? 'tardanza' : 'presente') : 'ausente'} />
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
