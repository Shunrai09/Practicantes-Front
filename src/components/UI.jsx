import { AlertTriangle, CheckCircle, Clock, XCircle, Info, Loader2, Calendar, Users } from 'lucide-react'

/* ─── Badge ─────────────────────────────────────────── */
const BADGE_VARIANTS = {
  green:  'badge-green',
  red:    'badge-red',
  amber:  'badge-amber',
  blue:   'badge-blue',
  gray:   'badge-gray',
}

export function Badge({ variant = 'gray', children, icon }) {
  return (
    <span className={`badge ${BADGE_VARIANTS[variant]}`}>
      {icon}
      {children}
    </span>
  )
}

export function EstadoBadge({ estado }) {
  const map = {
    presente:    { variant: 'green', label: 'Presente' },
    ausente:     { variant: 'red',   label: 'Ausente' },
    tardanza:    { variant: 'amber', label: 'Tardanza' },
    aprobado:    { variant: 'green', label: 'Aprobado' },
    rechazado:   { variant: 'red',   label: 'Rechazado' },
    pendiente:   { variant: 'amber', label: 'Pendiente' },
    en_revision: { variant: 'blue',  label: 'En revisión' },
    practicante: { variant: 'blue',  label: 'Practicante' },
    jefe:        { variant: 'green', label: 'Jefe de área' },
    admin:       { variant: 'gray',  label: 'Admin' },
  }
  const { variant, label } = map[estado] || { variant: 'gray', label: estado }
  return <Badge variant={variant}>{label}</Badge>
}

/* ─── Avatar ─────────────────────────────────────────── */
export function Avatar({ name = '', role, size = '' }) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const colorClass =
    role === 'jefe' ? 'avatar-green' :
    role === 'admin' ? 'avatar-purple' :
    'avatar-blue'

  return (
    <div className={`avatar ${colorClass} ${size === 'sm' ? 'avatar-sm' : size === 'lg' ? 'avatar-lg' : ''}`}>
      {initials}
    </div>
  )
}

/* ─── Empty State ────────────────────────────────────── */
export function EmptyState({ icon, message = 'Sin datos disponibles' }) {
  const Icon = icon || Calendar
  return (
    <div className="empty-state">
      <Icon />
      <p>{message}</p>
    </div>
  )
}

/* ─── Loading ────────────────────────────────────────── */
export function Loading({ text = 'Cargando...' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '24px 0', justifyContent: 'center', color: 'var(--ink-500)', fontSize: '0.85rem' }}>
      <div className="spinner" />
      {text}
    </div>
  )
}

/* ─── Alert ──────────────────────────────────────────── */
const ALERT_MAP = {
  success: { cls: 'alert-success', Icon: CheckCircle },
  warning: { cls: 'alert-warning', Icon: AlertTriangle },
  danger:  { cls: 'alert-danger',  Icon: XCircle },
  info:    { cls: 'alert-info',    Icon: Info },
}

export function Alert({ type = 'info', children, onClose }) {
  const { cls, Icon } = ALERT_MAP[type]
  return (
    <div className={`alert ${cls}`}>
      <Icon />
      <span style={{ flex: 1 }}>{children}</span>
      {onClose && (
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', lineHeight: 1, color: 'inherit', padding: 0 }}
        >
          ×
        </button>
      )}
    </div>
  )
}

/* ─── Confirm Dialog (simple inline) ────────────────── */
export function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
    }}>
      <div style={{
        background: '#fff', borderRadius: 14, padding: 28, width: 340,
        boxShadow: '0 8px 32px rgba(0,0,0,.15)'
      }}>
        <p style={{ fontSize: '0.9rem', color: 'var(--ink-900)', marginBottom: 20 }}>{message}</p>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={onCancel}>Cancelar</button>
          <button className="btn btn-danger" onClick={onConfirm}>Confirmar</button>
        </div>
      </div>
    </div>
  )
}
