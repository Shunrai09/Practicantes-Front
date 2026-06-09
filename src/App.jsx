import { Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import {
  LayoutDashboard, Clock, CalendarX, Users, FileText, Settings,
  LogOut, ClipboardList, CheckSquare, Home,
} from 'lucide-react'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import { Avatar } from './components/UI.jsx'

// Pages
import LoginPage from './pages/LoginPage.jsx'
import MarcarPage from './pages/MarcarPage.jsx'
import HistorialPage from './pages/HistorialPage.jsx'
import AusenciasPage from './pages/AusenciasPage.jsx'
import EquipoPage from './pages/EquipoPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import UsuariosPage from './pages/UsuariosPage.jsx'
import ReportesPage from './pages/ReportesPage.jsx'
import AusenciasAdminPage from './pages/AusenciasAdminPage.jsx'

function RequireAuth({ children, allowedRoles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user.rol)) return <Navigate to="/" replace />
  return children
}

const NAV_BY_ROLE = {
  practicante: [
    { to: '/',          icon: Clock,         label: 'Marcar asistencia' },
    { to: '/historial', icon: ClipboardList,  label: 'Mi historial' },
    { to: '/ausencias', icon: CalendarX,      label: 'Mis ausencias' },
  ],
  jefe: [
    { to: '/equipo',               icon: Users,         label: 'Mi equipo' },
    { to: '/equipo/ausencias',     icon: CalendarX,     label: 'Ausencias' },
    { to: '/equipo/asistencias',   icon: ClipboardList, label: 'Asistencias' },
    { to: '/usuarios',             icon: CheckSquare,   label: 'Practicantes' },
  ],
  admin: [
    { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/usuarios',   icon: Users,           label: 'Usuarios' },
    { to: '/reportes',   icon: FileText,        label: 'Reportes' },
    { to: '/admin/ausencias', icon: CalendarX,  label: 'Ausencias' },
  ],
}

function AppShell() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navItems = NAV_BY_ROLE[user?.rol] || []

  const pageTitle = () => {
    const path = location.pathname
    if (path === '/'                   ) return { title: 'Marcar asistencia', sub: 'Registra tu entrada y salida' }
    if (path === '/historial'          ) return { title: 'Mi historial', sub: 'Tus registros de asistencia' }
    if (path === '/ausencias'          ) return { title: 'Mis ausencias', sub: 'Gestiona tus ausencias' }
    if (path.startsWith('/equipo')     ) return { title: 'Mi área', sub: user?.area }
    if (path === '/dashboard'          ) return { title: 'Dashboard', sub: 'Resumen global de asistencia' }
    if (path === '/usuarios'           ) return { title: 'Usuarios', sub: 'Gestión de cuentas' }
    if (path === '/reportes'           ) return { title: 'Reportes', sub: 'Histórico y exportación' }
    if (path.startsWith('/admin')      ) return { title: 'Ausencias', sub: 'Todas las ausencias registradas' }
    return { title: 'CardenasCorp', sub: '' }
  }

  const { title, sub } = pageTitle()

  return (
    <div className="app-shell">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-name">Cardenas<span>Corp</span></div>
          <div className="sidebar-logo-sub">Control de asistencia</div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Menú</div>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <Icon />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-user">
          <Avatar name={user?.nombre} role={user?.rol} size="sm" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="sidebar-user-name">{user?.nombre}</div>
            <div className="sidebar-user-role">{user?.area}</div>
          </div>
          <button
            onClick={logout}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,.45)', padding: 4 }}
            title="Cerrar sesión"
          >
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="main-area">
        <header className="topbar">
          <div>
            <span className="topbar-title">{title}</span>
            {sub && <span className="topbar-sub">— {sub}</span>}
          </div>
          <div className="topbar-actions">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar name={user?.nombre} role={user?.rol} />
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, lineHeight: 1.2 }}>{user?.nombre}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--ink-500)' }}>
                  {user?.rol === 'jefe' ? 'Jefe de área' : user?.rol === 'admin' ? 'Administrador' : 'Practicante'}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="page-content">
          <Routes>
            {/* Practicante */}
            <Route path="/" element={<RequireAuth allowedRoles={['practicante']}><MarcarPage /></RequireAuth>} />
            <Route path="/historial" element={<RequireAuth allowedRoles={['practicante']}><HistorialPage /></RequireAuth>} />
            <Route path="/ausencias" element={<RequireAuth allowedRoles={['practicante']}><AusenciasPage /></RequireAuth>} />

            {/* Jefe */}
            <Route path="/equipo/*" element={<RequireAuth allowedRoles={['jefe']}><EquipoPage /></RequireAuth>} />

            {/* Admin */}
            <Route path="/dashboard" element={<RequireAuth allowedRoles={['admin']}><DashboardPage /></RequireAuth>} />
            <Route path="/usuarios"  element={<RequireAuth allowedRoles={['admin','jefe']}><UsuariosPage /></RequireAuth>} />
            <Route path="/reportes"  element={<RequireAuth allowedRoles={['admin']}><ReportesPage /></RequireAuth>} />
            <Route path="/admin/ausencias" element={<RequireAuth allowedRoles={['admin']}><AusenciasAdminPage /></RequireAuth>} />

            {/* Fallback by role */}
            <Route path="*" element={<RoleRedirect />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

function RoleRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.rol === 'jefe') return <Navigate to="/equipo" replace />
  if (user.rol === 'admin') return <Navigate to="/dashboard" replace />
  return <Navigate to="/" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { fontSize: '0.83rem', borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,.1)' },
        }}
      />
      <AppRouter />
    </AuthProvider>
  )
}

function AppRouter() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={user ? <RoleRedirect /> : <LoginPage />} />
      <Route path="/*" element={user ? <AppShell /> : <Navigate to="/login" replace />} />
    </Routes>
  )
}
