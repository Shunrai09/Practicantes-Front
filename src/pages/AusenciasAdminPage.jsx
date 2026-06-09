import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { ausenciaService } from '../services/api.js'
import { Loading, EmptyState, Avatar, Badge } from '../components/UI.jsx'
import { CalendarX, Check, X } from 'lucide-react'
import dayjs from 'dayjs'

export default function AusenciasAdminPage() {
  const [ausencias, setAusencias] = useState([])
  const [loading, setLoading]     = useState(true)
  const [filtro, setFiltro]       = useState('todas')

  const fetchAusencias = async () => {
    try {
      const res = await ausenciaService.getAll({ limite: 200 })
      setAusencias(res.data.ausencias)
    } catch { setAusencias([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchAusencias() }, [])

  const handleAprobar = async (id, valor) => {
    try {
      valor ? await ausenciaService.aprobar(id) : await ausenciaService.rechazar(id)
      toast.success(valor ? 'Ausencia aprobada' : 'Ausencia rechazada')
      fetchAusencias()
    } catch { toast.error('Error al procesar la solicitud') }
  }

  const pendientes = ausencias.filter((a) => a.aprobado === null)

  const filtered = ausencias.filter((a) => {
    if (filtro === 'pendientes') return a.aprobado === null
    return true
  })

  const tabs = [
    { key: 'todas',      label: 'Todas' },
    { key: 'pendientes', label: `Sin aprobar (${pendientes.length})` },
  ]

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Todas las ausencias</h1>
          <p>Seguimiento global de ausencias</p>
        </div>
      </div>

      <div className="tabs">
        {tabs.map((t) => (
          <div key={t.key} className={`tab${filtro === t.key ? ' active' : ''}`} onClick={() => setFiltro(t.key)}>
            {t.label}
          </div>
        ))}
      </div>

      <div className="card">
        {loading ? <Loading /> : filtered.length === 0 ? (
          <EmptyState icon={CalendarX} message="Sin ausencias en esta categoría" />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Practicante</th>
                  <th>Área</th>
                  <th>Fecha ausencia</th>
                  <th>Motivo</th>
                  <th>Estado</th>
                  <th>Jefe</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtered.sort((a, b) => b.fecha.localeCompare(a.fecha)).map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Avatar name={a.usuario?.nombre} role="practicante" size="sm" />
                        <span style={{ fontWeight: 500 }}>{a.usuario?.nombre}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--ink-500)' }}>{a.usuario?.area}</td>
                    <td>{dayjs(a.fecha).format('DD/MM/YYYY')}</td>
                    <td
                      style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                      title={a.motivo}
                    >
                      {a.motivo}
                    </td>
                    <td>
                      {a.aprobado === null
                        ? <Badge variant="blue">Pendiente</Badge>
                        : a.aprobado
                          ? <Badge variant="green">Aprobado</Badge>
                          : <Badge variant="red">Rechazado</Badge>}
                    </td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--ink-500)' }}>{a.jefe?.nombre || '—'}</td>
                    <td>
                      {a.aprobado === null && (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-sm btn-success" onClick={() => handleAprobar(a.id, true)} title="Aprobar"><Check size={13} /></button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleAprobar(a.id, false)} title="Rechazar"><X size={13} /></button>
                        </div>
                      )}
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
