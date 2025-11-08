# 🔐 Sistema de Autenticación Escalable y Robusto

Sistema completo de autenticación con arquitectura moderna, utilizando Docker Compose, PostgreSQL, Node.js/Express y React.

## 🚀 Características

### Backend
- ✅ API RESTful con Express.js
- ✅ Base de datos PostgreSQL con vistas optimizadas
- ✅ Autenticación JWT (JSON Web Tokens)
- ✅ Encriptación de contraseñas con bcrypt
- ✅ Sistema de roles (ADMIN y USER)
- ✅ Rate limiting para seguridad
- ✅ Middlewares de autenticación y autorización
- ✅ CRUD completo de usuarios
- ✅ Arquitectura escalable y modular

### Frontend
- ✅ React 18 con React Router v6
- ✅ Context API para gestión de estado
- ✅ Rutas protegidas
- ✅ Panel de administración completo
- ✅ Diseño responsive y moderno
- ✅ Integración con API via Axios

### Base de Datos
- ✅ PostgreSQL 15
- ✅ Vistas de base de datos para optimización
- ✅ Triggers automáticos
- ✅ Índices para rendimiento
- ✅ Sistema de sesiones
- ✅ Estadísticas de usuarios

## 📋 Requisitos

- Docker y Docker Compose
- Puertos disponibles: 80, 3000, 5432

## 🛠️ Instalación y Ejecución

### 1. Clonar o descargar el proyecto

```bash
cd auth-system
```

### 2. Configurar variables de entorno (opcional)

Puedes editar los valores en `docker-compose.yml` o crear archivos `.env` en backend y frontend.

### 3. Iniciar los servicios con Docker Compose

```bash
docker-compose up --build
```

Esto iniciará:
- **Base de datos PostgreSQL**: `localhost:5432`
- **Backend API**: `http://localhost:3000`
- **Frontend React**: `http://localhost:80`

### 4. Acceder a la aplicación

Abre tu navegador en: `http://localhost`

## 🔑 Primeros Pasos

### Crear el primer usuario ADMIN

Puedes crear usuarios de dos formas:

#### Opción 1: Desde el formulario de registro
1. Ve a `http://localhost/register`
2. Completa el formulario con tus datos
3. Los primeros usuarios serán tipo USER por defecto

#### Opción 2: Usando la API directamente (recomendado para primer ADMIN)

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@example.com",
    "password": "Admin123!",
    "role": "ADMIN"
  }'
```

### Iniciar sesión

1. Ve a `http://localhost/login`
2. Ingresa tus credenciales
3. Serás redirigido al dashboard

## 📊 Estructura del Proyecto

```
auth-system/
├── docker-compose.yml          # Orquestación de servicios
├── database/
│   └── init.sql               # Schema de base de datos
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── config/            # Configuraciones (DB, etc)
│       ├── controllers/       # Lógica de negocio
│       ├── middlewares/       # Middlewares (auth, etc)
│       ├── models/           # Modelos de datos
│       ├── routes/           # Rutas de la API
│       ├── services/         # Servicios (auth, etc)
│       └── server.js         # Punto de entrada
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── package.json
    └── src/
        ├── components/        # Componentes reutilizables
        ├── context/          # Context API
        ├── pages/            # Páginas principales
        ├── services/         # Servicios API
        └── styles/           # Estilos CSS
```

## 🔌 Endpoints de la API

### Autenticación
- `POST /api/auth/register` - Registrar nuevo usuario
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/logout` - Cerrar sesión
- `GET /api/auth/verify` - Verificar token

### Usuarios (requiere autenticación)
- `GET /api/users` - Obtener todos los usuarios (solo ADMIN)
- `GET /api/users/:id` - Obtener usuario por ID (solo ADMIN)
- `GET /api/users/profile` - Obtener perfil del usuario actual
- `POST /api/users` - Crear usuario (solo ADMIN)
- `PUT /api/users/:id` - Actualizar usuario
- `DELETE /api/users/:id` - Eliminar usuario (solo ADMIN)
- `GET /api/users/statistics` - Obtener estadísticas (solo ADMIN)

## 🔒 Seguridad

- Contraseñas encriptadas con bcrypt
- Tokens JWT con expiración
- Rate limiting en endpoints críticos
- Helmet para headers de seguridad
- CORS configurado
- Validación de datos de entrada
- SQL injection protection con queries parametrizadas

## 🎨 Características del Frontend

### Para todos los usuarios:
- Login y registro
- Dashboard con información personal
- Botón de cerrar sesión
- Navegación Home

### Para usuarios ADMIN:
- Acceso al panel de administración
- Ver todos los usuarios en tabla
- Crear nuevos usuarios
- Editar usuarios existentes
- Eliminar usuarios
- Ver estadísticas

## 🗄️ Base de Datos

### Tablas principales:
- `roles` - Roles del sistema
- `users` - Usuarios del sistema
- `sessions` - Sesiones activas

### Vistas optimizadas:
- `vw_users_detail` - Información detallada de usuarios
- `vw_active_sessions` - Sesiones activas
- `vw_user_statistics` - Estadísticas por rol

## 🔧 Mantenimiento

### Ver logs

```bash
# Todos los servicios
docker-compose logs -f

# Solo backend
docker-compose logs -f backend

# Solo base de datos
docker-compose logs -f database
```

### Detener servicios

```bash
docker-compose down
```

### Eliminar todo (incluyendo volúmenes)

```bash
docker-compose down -v
```

### Reiniciar servicios

```bash
docker-compose restart
```

## 📝 Variables de Entorno

### Backend (.env)
```
NODE_ENV=production
PORT=3000
DB_HOST=database
DB_PORT=5432
DB_NAME=auth_db
DB_USER=admin
DB_PASSWORD=admin123
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

### Frontend
```
REACT_APP_API_URL=http://localhost:3000
```

## 🚀 Escalabilidad

Este sistema está diseñado para ser escalable:

1. **Base de datos**: Usa vistas y índices para optimizar consultas
2. **Backend**: Arquitectura modular fácil de expandir
3. **Frontend**: Componentes reutilizables y separación de responsabilidades
4. **Docker**: Fácil de replicar y desplegar en cualquier entorno

## 📈 Próximas Mejoras

- [ ] Recuperación de contraseña
- [ ] Verificación de email
- [ ] Autenticación de dos factores (2FA)
- [ ] OAuth integration (Google, Facebook)
- [ ] Logs de auditoría
- [ ] Tests unitarios e integración
- [ ] CI/CD pipeline
- [ ] Kubernetes deployment

## 🤝 Contribuciones

Este es un proyecto base que puedes extender según tus necesidades.

## 📄 Licencia

MIT

---

**¡Disfruta tu sistema de autenticación escalable! 🎉**