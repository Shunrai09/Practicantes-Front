import { useState, useEffect } from 'react'
import { Download, Search } from 'lucide-react'
import { asistenciaService, usuarioService } from '../services/api.js'
import { Loading, EmptyState, Avatar } from '../components/UI.jsx'
import { FileText } from 'lucide-react'
import dayjs from 'dayjs'

export default function ReportesPage() {
  const [registros, setRegistros] = useState([])
  const [usuarios, setUsuarios]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [filtros, setFiltros]     = useState({
    usuario_id: '',
    mes: dayjs().format('YYYY-MM'),
  })

  useEffect(() => {
    usuarioService.getAll().then((res) => setUsuarios(res.data.usuarios.filter((u) => u.rol === 'practicante'))).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    asistenciaService.getAll(filtros)
      .then((res) => setRegistros(res.data.registros))
      .catch(() => setRegistros([]))
      .finally(() => setLoading(false))
  }, [filtros])

  const totalHoras = registros.reduce((acc, r) => {
    if (!r.entrada || !r.salida) return acc
    return acc + dayjs(`2000-01-01 ${r.salida}`).diff(dayjs(`2000-01-01 ${r.entrada}`), 'minute')
  }, 0)

  const exportCSV = () => {
    const headers = ['Practicante', 'Área', 'Fecha', 'Entrada', 'Salida', 'Horas']
    const rows = registros.map((r) => {
      const hrs = r.entrada && r.salida
        ? (dayjs(`2000-01-01 ${r.salida}`).diff(dayjs(`2000-01-01 ${r.entrada}`), 'minute') / 60).toFixed(2)
        : ''
      return [r.usuario?.nombre, r.usuario?.area, r.fecha, r.entrada || '', r.salida || '', hrs]
    })
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `asistencia_${filtros.mes}.csv`; a.click()
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Reportes</h1>
          <p>Historial completo de asistencia</p>
        </div>
        <button className="btn btn-ghost" onClick={exportCSV}>
          <Download size={15} /> Exportar CSV
        </button>
      </div>

      {/* Filtros */}
      <div className="card" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: 180 }}>
            <label className="form-label">Practicante</label>
            <select className="form-select" value={filtros.usuario_id} onChange={(e) => setFiltros({ ...filtros, usuario_id: e.target.value })}>
              <option value="">Todos los practicantes</option>
              {usuarios.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Mes</label>
            <input type="month" className="form-input" value={filtros.mes} onChange={(e) => setFiltros({ ...filtros, mes: e.target.value })} />
          </div>
        </div>
      </div>

      {/* Métricas */}
      <div className="metric-grid" style={{ marginBottom: 14 }}>
        <div className="metric-card ink"><div className="metric-label">Registros</div><div className="metric-value">{registros.length}</div></div>
        <div className="metric-card blue"><div className="metric-label">Días con asistencia</div><div className="metric-value">{registros.filter((r) => r.entrada).length}</div></div>
        <div className="metric-card green"><div className="metric-label">Total horas</div><div className="metric-value">{Math.floor(totalHoras / 60)}h</div></div>
      </div>

      {/* Tabla */}
      <div className="card">
        {loading ? <Loading /> : registros.length === 0 ? <EmptyState icon={FileText} message="Sin registros para los filtros seleccionados" /> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Practicante</th><th>Área</th><th>Fecha</th><th>Entrada</th><th>Salida</th><th>Horas</th></tr></thead>
              <tbody>
                {registros.map((r) => {
                  const hrs = r.entrada && r.salida
                    ? (() => { const d = dayjs(`2000-01-01 ${r.salida}`).diff(dayjs(`2000-01-01 ${r.entrada}`), 'minute'); return `${Math.floor(d/60)}h ${d%60}m` })()
                    : '—'
                  return (
                    <tr key={r.id}>
                      <td><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Avatar name={r.usuario?.nombre} role="practicante" size="sm" />{r.usuario?.nombre}</div></td>
                      <td>{r.usuario?.area}</td>
                      <td>{dayjs(r.fecha).format('DD/MM/YYYY')}</td>
                      <td>{r.entrada || '—'}</td>
                      <td>{r.salida || '—'}</td>
                      <td>{hrs}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
