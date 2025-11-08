# ✅ CHECKLIST DE VERIFICACIÓN DEL SISTEMA

Usa este checklist para verificar que todo está funcionando correctamente.

## 🚀 INICIO DEL SISTEMA

- [ ] Docker y Docker Compose instalados
- [ ] Puertos 80, 3000 y 5432 disponibles
- [ ] Ejecutado `docker-compose up --build`
- [ ] Los 3 servicios (database, backend, frontend) están corriendo
- [ ] No hay errores críticos en los logs

```bash
# Verificar servicios activos
docker-compose ps
```

---

## 🗄️ BASE DE DATOS

- [ ] PostgreSQL está corriendo en puerto 5432
- [ ] Conexión exitosa desde el backend
- [ ] Tablas creadas correctamente:
    - [ ] roles
    - [ ] users
    - [ ] sessions
- [ ] Vistas creadas correctamente:
    - [ ] vw_users_detail
    - [ ] vw_active_sessions
    - [ ] vw_user_statistics
- [ ] Triggers funcionando (update_updated_at)
- [ ] Roles insertados (ADMIN y USER)

### Verificación manual:
```bash
docker-compose exec database psql -U admin -d auth_db

# Dentro de psql:
\dt      # Ver tablas
\dv      # Ver vistas
SELECT * FROM roles;  # Ver roles
\q       # Salir
```

---

## 🔧 BACKEND (API)

- [ ] Backend corriendo en puerto 3000
- [ ] Health check responde correctamente

```bash
curl http://localhost:3000/health
# Debe responder: {"success":true,"message":"API funcionando correctamente",...}
```

### Endpoints de Autenticación
- [ ] POST /api/auth/register funciona
- [ ] POST /api/auth/login funciona
- [ ] POST /api/auth/logout funciona
- [ ] GET /api/auth/verify funciona con token válido

### Endpoints de Usuarios
- [ ] GET /api/users funciona (solo ADMIN)
- [ ] GET /api/users/:id funciona (solo ADMIN)
- [ ] GET /api/users/profile funciona
- [ ] POST /api/users funciona (solo ADMIN)
- [ ] PUT /api/users/:id funciona
- [ ] DELETE /api/users/:id funciona (solo ADMIN)
- [ ] GET /api/users/statistics funciona (solo ADMIN)

### Seguridad
- [ ] Rate limiting activo
- [ ] JWT tokens funcionan correctamente
- [ ] Contraseñas se hashean (bcrypt)
- [ ] Middleware de autenticación funciona
- [ ] Middleware de roles funciona
- [ ] CORS configurado correctamente
- [ ] Helmet aplicado

### Prueba de registro:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@test.com",
    "password": "Test123!",
    "role": "USER"
  }'
```

### Prueba de login:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "Test123!"
  }'
```

---

## 🎨 FRONTEND

- [ ] Frontend accesible en http://localhost
- [ ] Nginx sirviendo archivos correctamente

### Páginas Públicas
- [ ] http://localhost/login carga correctamente
- [ ] http://localhost/register carga correctamente
- [ ] Formulario de login funcional
- [ ] Formulario de registro funcional
- [ ] Validaciones de formularios funcionan
- [ ] Mensajes de error se muestran correctamente

### Funcionalidad de Autenticación
- [ ] Registro de nuevo usuario funciona
- [ ] Login con credenciales válidas funciona
- [ ] Login con credenciales inválidas muestra error
- [ ] Token se guarda en localStorage
- [ ] Redirección al dashboard después de login
- [ ] Redirección al login si no autenticado

### Dashboard (Usuario Autenticado)
- [ ] http://localhost/dashboard accesible después de login
- [ ] Información de usuario se muestra correctamente
- [ ] Botón "Home" funciona
- [ ] Botón "Cerrar Sesión" funciona
- [ ] Logout limpia el localStorage
- [ ] Redirección al login después de logout

### Panel de Administración (Solo ADMIN)
- [ ] http://localhost/admin accesible solo para ADMIN
- [ ] USER no puede acceder al panel admin
- [ ] Tabla de usuarios se carga correctamente
- [ ] Botón "Nuevo Usuario" funciona
- [ ] Modal de crear usuario se abre
- [ ] Crear usuario funciona
- [ ] Botón "Editar" funciona
- [ ] Modal de editar usuario se abre con datos
- [ ] Editar usuario funciona
- [ ] Botón "Eliminar" funciona
- [ ] Confirmación de eliminación aparece
- [ ] Eliminar usuario funciona
- [ ] No se puede eliminar a sí mismo

### Estilos y UX
- [ ] Diseño responsive funciona en móvil
- [ ] Diseño responsive funciona en tablet
- [ ] Diseño responsive funciona en desktop
- [ ] Animaciones y transiciones funcionan
- [ ] Colores y gradientes se ven correctamente
- [ ] Badges de roles se muestran correctamente
- [ ] Estados de carga se muestran

---

## 🔐 SEGURIDAD

### Autenticación
- [ ] No se puede acceder a rutas protegidas sin token
- [ ] Token expirado redirige al login
- [ ] Token inválido redirige al login
- [ ] Contraseñas nunca se muestran en plaintext
- [ ] JWT tokens tienen expiración (24h)

### Autorización
- [ ] USER no puede acceder a endpoints de ADMIN
- [ ] USER no puede ver el panel de administración
- [ ] ADMIN puede acceder a todos los endpoints
- [ ] Solo se puede editar propio perfil (o ser ADMIN)
- [ ] No se puede cambiar rol propio sin ser ADMIN

### Validaciones
- [ ] Email debe tener formato válido
- [ ] Contraseña mínimo 6 caracteres
- [ ] Username requerido
- [ ] No se pueden registrar emails duplicados
- [ ] No se pueden registrar usernames duplicados

### Rate Limiting
- [ ] Límite general de 100 req/15min funciona
- [ ] Límite de auth de 5 req/15min funciona
- [ ] Mensajes de límite excedido se muestran

---

## 🧪 PRUEBAS FUNCIONALES

### Flujo Completo de Usuario Normal (USER)

1. [ ] Registrarse como USER
2. [ ] Iniciar sesión
3. [ ] Ver dashboard con información correcta
4. [ ] Intentar acceder a /admin (debe rechazar)
5. [ ] Ver perfil propio
6. [ ] Editar perfil propio
7. [ ] Cerrar sesión
8. [ ] Verificar que token se eliminó

### Flujo Completo de Administrador (ADMIN)

1. [ ] Registrarse como ADMIN (o crear via API)
2. [ ] Iniciar sesión
3. [ ] Ver dashboard
4. [ ] Acceder al panel de administración
5. [ ] Ver lista de todos los usuarios
6. [ ] Crear nuevo usuario (USER)
7. [ ] Crear nuevo usuario (ADMIN)
8. [ ] Editar usuario existente
9. [ ] Cambiar rol de usuario
10. [ ] Intentar eliminar propio usuario (debe rechazar)
11. [ ] Eliminar otro usuario
12. [ ] Ver estadísticas
13. [ ] Cerrar sesión

---

## 📊 MONITOREO

- [ ] Logs del backend son claros y útiles
- [ ] Logs de la BD muestran conexiones
- [ ] No hay memory leaks visibles
- [ ] CPU usage es razonable
- [ ] Conexiones a BD se cierran correctamente

```bash
# Ver uso de recursos
docker stats
```

---

## 🐛 CASOS DE ERROR

- [ ] Error 404 para rutas inexistentes
- [ ] Error 401 para acceso no autenticado
- [ ] Error 403 para acceso no autorizado
- [ ] Error 400 para datos inválidos
- [ ] Error 500 manejado correctamente
- [ ] Mensajes de error son claros para el usuario
- [ ] Stack traces no se exponen en producción

---

## 🔄 PERSISTENCIA

- [ ] Usuarios se guardan en la base de datos
- [ ] Datos persisten después de reiniciar containers
- [ ] Sesiones se registran en la tabla sessions
- [ ] Last_login se actualiza correctamente
- [ ] Timestamps (created_at, updated_at) funcionan

### Prueba de persistencia:
```bash
# Crear usuario
curl -X POST http://localhost:3000/api/auth/register ...

# Reiniciar containers
docker-compose restart

# Verificar que el usuario sigue existiendo
curl -X POST http://localhost:3000/api/auth/login ...
```

---

## 📱 COMPATIBILIDAD

- [ ] Chrome/Edge (Windows, Mac, Linux)
- [ ] Firefox (Windows, Mac, Linux)
- [ ] Safari (Mac, iOS)
- [ ] Móviles Android
- [ ] Móviles iOS

---

## ✨ CHECKLIST DE PRODUCCIÓN

Antes de ir a producción, asegúrate de:

- [ ] Cambiar JWT_SECRET por uno seguro y único
- [ ] Cambiar contraseñas de base de datos
- [ ] Configurar NODE_ENV=production
- [ ] Deshabilitar logs detallados
- [ ] Configurar límites de rate limiting apropiados
- [ ] Configurar CORS solo para dominios autorizados
- [ ] Habilitar HTTPS
- [ ] Configurar backups automáticos de BD
- [ ] Configurar monitoreo (ej: Prometheus, Grafana)
- [ ] Configurar alertas
- [ ] Documentar credenciales en lugar seguro
- [ ] Realizar pruebas de carga
- [ ] Configurar CDN para assets estáticos
- [ ] Configurar logs centralizados

---

## 📋 RESUMEN

### ✅ Sistema Básico Funcional
- [ ] Base de datos funcionando
- [ ] Backend API funcionando
- [ ] Frontend funcionando
- [ ] Autenticación funcionando
- [ ] Roles y permisos funcionando

### ✅ Funcionalidades Core
- [ ] Registro de usuarios
- [ ] Login/Logout
- [ ] Dashboard de usuario
- [ ] Panel de administración
- [ ] CRUD de usuarios

### ✅ Seguridad
- [ ] JWT tokens
- [ ] Contraseñas hasheadas
- [ ] Rate limiting
- [ ] Validaciones
- [ ] Protección de rutas

### ✅ Escalabilidad
- [ ] Arquitectura modular
- [ ] Docker Compose
- [ ] Vistas de BD optimizadas
- [ ] Separación de responsabilidades

---

**Si todos los checks están marcados, ¡tu sistema está listo para usarse! 🎉**

**Si algo falla, revisa:**
1. Logs: `docker-compose logs -f`
2. Estado: `docker-compose ps`
3. Guía de problemas comunes en COMANDOS.md