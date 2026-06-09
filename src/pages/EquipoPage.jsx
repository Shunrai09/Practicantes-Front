import { useState, useEffect } from 'react'
import { Routes, Route, NavLink, useNavigate, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Check, X, Users, CalendarX, ClipboardList } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { ausenciaService, asistenciaService, usuarioService } from '../services/api.js'
import { EmptyState, Loading, EstadoBadge, Avatar, Badge } from '../components/UI.jsx'
import dayjs from 'dayjs'
import 'dayjs/locale/es'
dayjs.locale('es')

/* ── Subpage: Mi Equipo ───────────────────────────── */
function SubEquipo({ equipo, registrosHoy }) {
  if (!equipo.length) return <EmptyState icon={Users} message="No tienes practicantes asignados" />
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr><th>Practicante</th><th>Estado hoy</th><th>Entrada</th><th>Salida</th></tr>
        </thead>
        <tbody>
          {equipo.map((u) => {
            const r = registrosHoy.find((x) => x.usuario_id === u.id)
            return (
              <tr key={u.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Avatar name={u.nombre} role="practicante" />
                    <div>
                      <div style={{ fontWeight: 500 }}>{u.nombre}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--ink-500)' }}>{u.email}</div>
                    </div>
                  </div>
                </td>
                <td><EstadoBadge estado={r?.entrada ? 'presente' : 'ausente'} /></td>
                <td>{r?.entrada || '—'}</td>
                <td>{r?.salida || '—'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/* ── Subpage: Ausencias ───────────────────────────── */
function SubAusencias({ area }) {
  const [ausencias, setAusencias] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchAusencias = async () => {
    try {
      const res = await ausenciaService.getByArea(area)
      setAusencias(res.data.ausencias)
    } catch { setAusencias([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchAusencias() }, [area])

  const handleAprobar = async (id, valor) => {
    try {
      valor ? await ausenciaService.aprobar(id) : await ausenciaService.rechazar(id)
      toast.success(valor ? 'Ausencia aprobada' : 'Ausencia rechazada')
      fetchAusencias()
    } catch { toast.error('Error al procesar la solicitud') }
  }

  if (loading) return <Loading />
  if (!ausencias.length) return <EmptyState icon={CalendarX} message="Sin ausencias en tu área" />

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr><th>Practicante</th><th>Fecha</th><th>Motivo</th><th>Estado</th><th>Acciones</th></tr>
        </thead>
        <tbody>
          {ausencias.map((a) => (
            <tr key={a.id}>
              <td style={{ fontWeight: 500 }}>{a.usuario?.nombre}</td>
              <td>{dayjs(a.fecha).format('DD/MM/YYYY')}</td>
              <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={a.motivo}>{a.motivo}</td>
              <td>{a.aprobado === null ? <Badge variant="blue">Pendiente</Badge> : a.aprobado ? <Badge variant="green">Aprobado</Badge> : <Badge variant="red">Rechazado</Badge>}</td>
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
  )
}

/* ── Subpage: Asistencias ─────────────────────────── */
function SubAsistencias({ area }) {
  const [registros, setRegistros] = useState([])
  const [loading, setLoading] = useState(true)
  const [mes, setMes] = useState(dayjs().format('YYYY-MM'))

  useEffect(() => {
    setLoading(true)
    asistenciaService.getByArea(area, { mes })
      .then((res) => setRegistros(res.data.registros))
      .catch(() => setRegistros([]))
      .finally(() => setLoading(false))
  }, [area, mes])

  if (loading) return <Loading />
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <input type="month" className="form-input" value={mes} onChange={(e) => setMes(e.target.value)} style={{ width: 160 }} />
      </div>
      {registros.length === 0 ? <EmptyState icon={ClipboardList} message="Sin registros para este mes" /> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Practicante</th><th>Fecha</th><th>Entrada</th><th>Salida</th><th>Horas</th></tr></thead>
            <tbody>
              {registros.map((r) => {
                const hrs = r.entrada && r.salida
                  ? (() => { const d = dayjs(`2000-01-01 ${r.salida}`).diff(dayjs(`2000-01-01 ${r.entrada}`), 'minute'); return `${Math.floor(d/60)}h ${d%60}m` })()
                  : '—'
                return (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 500 }}>{r.usuario?.nombre}</td>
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
  )
}

/* ── Main EquipoPage ──────────────────────────────── */
export default function EquipoPage() {
  const { user } = useAuth()
  const location = useLocation()
  const [equipo, setEquipo]           = useState([])
  const [registrosHoy, setRegistrosHoy] = useState([])
  const [loading, setLoading]         = useState(true)

  useEffect(() => {
    Promise.all([
      usuarioService.getByArea(user.area),
      asistenciaService.getByArea(user.area, { fecha: dayjs().format('YYYY-MM-DD') }),
    ])
      .then(([uRes, rRes]) => {
        setEquipo(uRes.data.usuarios.filter((u) => u.rol === 'practicante'))
        setRegistrosHoy(rRes.data.registros)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user.area])

  const tabs = [
    { to: '/equipo',              exact: true, label: 'Mi equipo' },
    { to: '/equipo/ausencias',    exact: false, label: 'Ausencias' },
    { to: '/equipo/asistencias',  exact: false, label: 'Asistencias' },
  ]

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Área de {user.area}</h1>
          <p>{equipo.length} practicante{equipo.length !== 1 ? 's' : ''} a cargo</p>
        </div>
      </div>

      {/* Métricas */}
      <div className="metric-grid">
        <div className="metric-card blue">
          <div className="metric-label">Practicantes</div>
          <div className="metric-value">{equipo.length}</div>
        </div>
        <div className="metric-card green">
          <div className="metric-label">Presentes hoy</div>
          <div className="metric-value">{registrosHoy.filter((r) => r.entrada).length}</div>
        </div>
        <div className="metric-card red">
          <div className="metric-label">Ausentes hoy</div>
          <div className="metric-value">{equipo.length - registrosHoy.filter((r) => r.entrada).length}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {tabs.map(({ to, exact, label }) => (
          <NavLink key={to} to={to} end={exact} className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>
            {label}
          </NavLink>
        ))}
      </div>

      <div className="card">
        {loading ? <Loading /> : (
          <Routes>
            <Route index element={<SubEquipo equipo={equipo} registrosHoy={registrosHoy} />} />
            <Route path="ausencias" element={<SubAusencias area={user.area} />} />
            <Route path="asistencias" element={<SubAsistencias area={user.area} />} />
          </Routes>
        )}
      </div>
    </div>
  )
}
