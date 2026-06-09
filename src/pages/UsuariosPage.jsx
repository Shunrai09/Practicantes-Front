import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { PlusCircle, Trash2, Users } from 'lucide-react'
import { usuarioService } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { Loading, EmptyState, Avatar, EstadoBadge, ConfirmDialog } from '../components/UI.jsx'

const ROLES_ADMIN = [
  { value: 'practicante', label: 'Practicante' },
  { value: 'jefe',        label: 'Jefe de área' },
  { value: 'admin',       label: 'Administrador' },
]

const DIAS = [
  { value: 'lunes',     label: 'Lun' },
  { value: 'martes',    label: 'Mar' },
  { value: 'miercoles', label: 'Mié' },
  { value: 'jueves',    label: 'Jue' },
  { value: 'viernes',   label: 'Vie' },
  { value: 'sabado',    label: 'Sáb' },
  { value: 'domingo',   label: 'Dom' },
]

const DIAS_DEFAULT = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes']

const emptyForm = (area = '') => ({
  nombre: '', email: '', password: '', rol: 'practicante', area,
  jefe_id: '', horario_entrada: '08:00', horario_salida: '17:00',
  dias_trabajo: DIAS_DEFAULT,
})

export default function UsuariosPage() {
  const { user: me } = useAuth()
  const esJefe = me?.rol === 'jefe'

  const [usuarios, setUsuarios]     = useState([])
  const [loading, setLoading]       = useState(true)
  const [showForm, setShowForm]     = useState(false)
  const [form, setForm]             = useState(emptyForm(esJefe ? me.area : ''))
  const [submitting, setSubmitting] = useState(false)
  const [confirm, setConfirm]       = useState(null)

  const jefes = usuarios.filter((u) => u.rol === 'jefe')

  const fetchUsuarios = async () => {
    try {
      const res = esJefe
        ? await usuarioService.getByArea(me.area)
        : await usuarioService.getAll()
      setUsuarios(res.data.usuarios)
    } catch { setUsuarios([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchUsuarios() }, [])

  const toggleDia = (dia) =>
    setForm((prev) => ({
      ...prev,
      dias_trabajo: prev.dias_trabajo.includes(dia)
        ? prev.dias_trabajo.filter((d) => d !== dia)
        : [...prev.dias_trabajo, dia],
    }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.rol === 'practicante' && !form.dias_trabajo.length) {
      toast.error('Selecciona al menos un día de trabajo')
      return
    }
    setSubmitting(true)
    try {
      const payload = { ...form }
      if (form.rol !== 'practicante') {
        delete payload.jefe_id
        delete payload.horario_entrada
        delete payload.horario_salida
        delete payload.dias_trabajo
      } else {
        payload.dias_trabajo = form.dias_trabajo.join(',')
      }
      await usuarioService.crear(payload)
      toast.success(`Usuario ${form.nombre} creado`)
      setForm(emptyForm(esJefe ? me.area : ''))
      setShowForm(false)
      fetchUsuarios()
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error al crear el usuario')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await usuarioService.eliminar(id)
      toast.success('Usuario eliminado')
      fetchUsuarios()
    } catch { toast.error('No se pudo eliminar el usuario') }
    setConfirm(null)
  }

  return (
    <div>
      {confirm && (
        <ConfirmDialog
          message={`¿Eliminar a ${confirm.nombre}? Esta acción no se puede deshacer.`}
          onConfirm={() => handleDelete(confirm.id)}
          onCancel={() => setConfirm(null)}
        />
      )}

      <div className="page-header">
        <div className="page-header-left">
          <h1>{esJefe ? `Practicantes — ${me.area}` : 'Usuarios'}</h1>
          <p>{usuarios.length} cuentas registradas</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          <PlusCircle size={15} />
          {esJefe ? 'Nuevo practicante' : 'Nuevo usuario'}
        </button>
      </div>

      {/* ── Formulario ─────────────────────────────────────── */}
      {showForm && (
        <div className="card" style={{ marginBottom: 14 }}>
          <div className="card-title" style={{ marginBottom: 14 }}>
            {esJefe ? 'Registrar practicante' : 'Crear usuario'}
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Nombre completo</label>
                <input className="form-input" value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Correo electrónico</label>
                <input type="email" className="form-input" value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Contraseña</label>
                <input type="password" className="form-input" value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              </div>

              {/* Solo admin elige el rol */}
              {!esJefe && (
                <div className="form-group">
                  <label className="form-label">Rol</label>
                  <select className="form-select" value={form.rol}
                    onChange={(e) => setForm({ ...form, rol: e.target.value })}>
                    {ROLES_ADMIN.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Área</label>
                <input className="form-input" value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                  disabled={esJefe} required />
              </div>

              {/* Solo admin elige el jefe asignado */}
              {!esJefe && form.rol === 'practicante' && (
                <div className="form-group">
                  <label className="form-label">Jefe de área</label>
                  <select className="form-select" value={form.jefe_id}
                    onChange={(e) => setForm({ ...form, jefe_id: e.target.value })}>
                    <option value="">Sin asignar</option>
                    {jefes.map((j) => (
                      <option key={j.id} value={j.id}>{j.nombre} — {j.area}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* ── Horario (solo practicantes) ─────────────── */}
            {form.rol === 'practicante' && (
              <>
                <div className="form-grid-2" style={{ marginTop: 4 }}>
                  <div className="form-group">
                    <label className="form-label">Hora de entrada</label>
                    <input type="time" className="form-input" value={form.horario_entrada}
                      onChange={(e) => setForm({ ...form, horario_entrada: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Hora de salida</label>
                    <input type="time" className="form-input" value={form.horario_salida}
                      onChange={(e) => setForm({ ...form, horario_salida: e.target.value })} required />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Días de trabajo</label>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                    {DIAS.map((d) => {
                      const activo = form.dias_trabajo.includes(d.value)
                      return (
                        <button
                          key={d.value}
                          type="button"
                          onClick={() => toggleDia(d.value)}
                          style={{
                            padding: '5px 14px',
                            borderRadius: 6,
                            border: '1.5px solid',
                            fontSize: '0.8rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                            transition: 'all .15s',
                            borderColor: activo ? 'var(--blue-600)' : 'var(--gray-300)',
                            background:  activo ? 'var(--blue-50)'  : 'white',
                            color:       activo ? 'var(--blue-700)' : 'var(--ink-400)',
                          }}
                        >
                          {d.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? <div className="spinner" style={{ width: 14, height: 14 }} /> : <PlusCircle size={14} />}
                Crear
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancelar</button>
            </div>
          </form>
        </div>
      )}

      {/* ── Tabla ──────────────────────────────────────────── */}
      <div className="card">
        {loading ? <Loading /> : usuarios.length === 0 ? (
          <EmptyState icon={Users} message="Sin usuarios registrados" />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Email</th>
                  <th>Área</th>
                  <th>Rol</th>
                  <th>Horario</th>
                  <th>Días</th>
                  {!esJefe && <th></th>}
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Avatar name={u.nombre} role={u.rol} />
                        <span style={{ fontWeight: 500 }}>{u.nombre}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--ink-500)' }}>{u.email}</td>
                    <td>{u.area}</td>
                    <td><EstadoBadge estado={u.rol} /></td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--ink-500)', whiteSpace: 'nowrap' }}>
                      {u.rol === 'practicante'
                        ? `${u.horario_entrada?.slice(0, 5)} – ${u.horario_salida?.slice(0, 5)}`
                        : '—'}
                    </td>
                    <td style={{ fontSize: '0.75rem', color: 'var(--ink-400)' }}>
                      {u.rol === 'practicante' && u.dias_trabajo
                        ? u.dias_trabajo.split(',').map((d) => d.slice(0, 3)).join(' · ')
                        : '—'}
                    </td>
                    {!esJefe && (
                      <td>
                        {u.rol !== 'admin' && (
                          <button
                            className="btn btn-sm btn-ghost"
                            onClick={() => setConfirm(u)}
                            style={{ color: 'var(--red-700)' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </td>
                    )}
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
