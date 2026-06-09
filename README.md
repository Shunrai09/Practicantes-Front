# CardenasCorp — Control de Asistencia · Frontend

Aplicativo web para la gestión de asistencia de practicantes de CardenasCorp.

## Stack

- **React 18** + **Vite 5**
- **React Router v6** — rutas por rol
- **Axios** — capa de servicios HTTP con interceptores JWT
- **dayjs** — manejo de fechas (locale español)
- **react-hot-toast** — notificaciones
- **lucide-react** — iconografía

---

## Inicio rápido

```bash
# 1. Instalar dependencias
npm install

# 2. Arrancar en modo desarrollo
#    El backend debe correr en http://localhost:3000
npm run dev

# 3. Build para producción
npm run build
```

La app corre en **http://localhost:5173**.  
Las llamadas a `/api/*` se redirigen al backend en `http://localhost:3000` (ver `vite.config.js`).

---

## Estructura del proyecto

```
src/
├── main.jsx                  # Entry point
├── App.jsx                   # Shell: sidebar, topbar, rutas por rol
├── index.css                 # Sistema de diseño global
│
├── context/
│   └── AuthContext.jsx       # Sesión de usuario + token JWT
│
├── services/
│   └── api.js                # Axios + todos los endpoints del backend
│
├── components/
│   ├── UI.jsx                # Badge, Avatar, Alert, EmptyState, Loading, ConfirmDialog
│   └── Clock.jsx             # Reloj analógico SVG en tiempo real
│
└── pages/
    ├── LoginPage.jsx         # Login con email/contraseña
    │
    │   ── Practicante ──
    ├── MarcarPage.jsx        # Marcar entrada / salida (reloj analógico)
    ├── HistorialPage.jsx     # Historial mensual de asistencias
    ├── AusenciasPage.jsx     # Registrar ausencias + validar recuperaciones
    │
    │   ── Jefe de área ──
    ├── EquipoPage.jsx        # Equipo del día + aprobar/rechazar ausencias + asistencias del área
    │
    │   ── Administrador ──
    ├── DashboardPage.jsx     # Dashboard global + alertas de vencimientos
    ├── UsuariosPage.jsx      # CRUD de usuarios
    ├── ReportesPage.jsx      # Reportes filtrables + exportar CSV
    └── AusenciasAdminPage.jsx # Vista global de ausencias con filtros
```

---

## Roles y acceso

| Rol          | Páginas accesibles                                              |
|--------------|----------------------------------------------------------------|
| `practicante`| Marcar asistencia · Mi historial · Mis ausencias               |
| `jefe`       | Mi equipo · Ausencias del área · Asistencias del área          |
| `admin`      | Dashboard · Usuarios · Reportes · Todas las ausencias          |

La protección de rutas se hace en `App.jsx` con el componente `RequireAuth`.

---

## Conexión con el backend

Todos los endpoints están centralizados en `src/services/api.js`.  
El token JWT se envía automáticamente en el header `Authorization: Bearer <token>`.

### Endpoints esperados

| Servicio         | Método | Ruta                              |
|------------------|--------|-----------------------------------|
| Login            | POST   | `/api/auth/login`                 |
| Me               | GET    | `/api/auth/me`                    |
| Marcar entrada   | POST   | `/api/asistencia/entrada`         |
| Marcar salida    | POST   | `/api/asistencia/salida`          |
| Asistencia hoy   | GET    | `/api/asistencia/hoy`             |
| Mis asistencias  | GET    | `/api/asistencia/mia?mes=YYYY-MM` |
| Todas            | GET    | `/api/asistencia?mes=&usuario_id=`|
| Por área         | GET    | `/api/asistencia/area/:area`      |
| Crear ausencia   | POST   | `/api/ausencias`                  |
| Mis ausencias    | GET    | `/api/ausencias/mias`             |
| Todas ausencias  | GET    | `/api/ausencias`                  |
| Por área         | GET    | `/api/ausencias/area/:area`       |
| Aprobar          | PATCH  | `/api/ausencias/:id/aprobar`      |
| Rechazar         | PATCH  | `/api/ausencias/:id/rechazar`     |
| Marcar recuperada| PATCH  | `/api/ausencias/:id/recuperada`   |
| Get usuarios     | GET    | `/api/usuarios`                   |
| Crear usuario    | POST   | `/api/usuarios`                   |
| Eliminar usuario | DELETE | `/api/usuarios/:id`               |
| Por área         | GET    | `/api/usuarios/area/:area`        |

---

## Variables de entorno (producción)

Crea un archivo `.env` en la raíz:

```env
VITE_API_URL=https://api.tudominio.com
```

Y actualiza `vite.config.js` o `api.js` con `import.meta.env.VITE_API_URL`.
