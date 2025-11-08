# 🛠️ COMANDOS ÚTILES

## 🚀 INICIO Y GESTIÓN

### Iniciar todos los servicios
```bash
docker-compose up --build
```

### Iniciar en segundo plano (detached)
```bash
docker-compose up -d --build
```

### Detener servicios
```bash
docker-compose down
```

### Detener y eliminar volúmenes (CUIDADO: borra datos)
```bash
docker-compose down -v
```

### Reiniciar un servicio específico
```bash
docker-compose restart backend
docker-compose restart frontend
docker-compose restart database
```

### Ver logs en tiempo real
```bash
# Todos los servicios
docker-compose logs -f

# Un servicio específico
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f database
```

## 🔍 DEBUGGING

### Ver estado de los contenedores
```bash
docker-compose ps
```

### Ejecutar comandos dentro de un contenedor
```bash
# Abrir bash en el backend
docker-compose exec backend sh

# Abrir bash en la base de datos
docker-compose exec database psql -U admin -d auth_db
```

### Ver uso de recursos
```bash
docker stats
```

## 🗄️ BASE DE DATOS

### Conectarse a PostgreSQL
```bash
docker-compose exec database psql -U admin -d auth_db
```

### Comandos SQL útiles dentro de psql
```sql
-- Ver todas las tablas
\dt

-- Ver todas las vistas
\dv

-- Ver estructura de una tabla
\d users

-- Ver todos los usuarios
SELECT * FROM vw_users_detail;

-- Ver sesiones activas
SELECT * FROM vw_active_sessions;

-- Ver estadísticas
SELECT * FROM vw_user_statistics;

-- Salir
\q
```

### Backup de la base de datos
```bash
docker-compose exec database pg_dump -U admin auth_db > backup.sql
```

### Restaurar base de datos
```bash
docker-compose exec -T database psql -U admin auth_db < backup.sql
```

## 🧪 TESTING DE LA API

### Health check
```bash
curl http://localhost:3000/health
```

### Registrar un usuario
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "Test123!",
    "role": "USER"
  }'
```

### Registrar un ADMIN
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

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "Admin123!"
  }'
```

### Obtener todos los usuarios (necesitas el token de arriba)
```bash
TOKEN="tu-token-aqui"

curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer $TOKEN"
```

### Crear usuario (como admin)
```bash
TOKEN="tu-token-admin-aqui"

curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newuser",
    "email": "new@example.com",
    "password": "Password123!",
    "role": "USER"
  }'
```

### Actualizar usuario
```bash
TOKEN="tu-token-aqui"
USER_ID="id-del-usuario"

curl -X PUT http://localhost:3000/api/users/$USER_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "updated_username",
    "email": "updated@example.com"
  }'
```

### Eliminar usuario
```bash
TOKEN="tu-token-admin-aqui"
USER_ID="id-del-usuario"

curl -X DELETE http://localhost:3000/api/users/$USER_ID \
  -H "Authorization: Bearer $TOKEN"
```

### Obtener estadísticas
```bash
TOKEN="tu-token-admin-aqui"

curl -X GET http://localhost:3000/api/users/statistics \
  -H "Authorization: Bearer $TOKEN"
```

## 🐛 SOLUCIÓN DE PROBLEMAS

### Puerto en uso
```bash
# Linux/Mac - Ver qué está usando el puerto
sudo lsof -i :80
sudo lsof -i :3000
sudo lsof -i :5432

# Matar proceso por puerto
sudo kill -9 $(sudo lsof -t -i:80)
```

### Reconstruir un servicio específico
```bash
docker-compose up --build backend
docker-compose up --build frontend
```

### Limpiar Docker (CUIDADO: elimina todo lo no usado)
```bash
docker system prune -a --volumes
```

### Ver logs de errores
```bash
docker-compose logs --tail=100 backend
docker-compose logs --tail=100 database
```

### Reiniciar desde cero
```bash
# Detener todo
docker-compose down -v

# Limpiar imágenes antiguas
docker-compose build --no-cache

# Iniciar de nuevo
docker-compose up --build
```

## 📊 MONITOREO

### Ver uso de CPU y memoria
```bash
docker stats
```

### Ver tamaño de volúmenes
```bash
docker volume ls
docker volume inspect auth-system_postgres_data
```

### Ver redes Docker
```bash
docker network ls
docker network inspect auth-system_auth_network
```

## 🔄 ACTUALIZACIONES

### Actualizar dependencias del backend
```bash
docker-compose exec backend npm update
```

### Instalar nueva dependencia en el backend
```bash
docker-compose exec backend npm install nombre-paquete
```

### Rebuild después de cambios en package.json
```bash
docker-compose up --build backend
```

## 📦 EXPORTAR/IMPORTAR

### Exportar imagen Docker
```bash
docker save -o backend.tar auth-system_backend
docker save -o frontend.tar auth-system_frontend
```

### Importar imagen Docker
```bash
docker load -i backend.tar
docker load -i frontend.tar
```

## 🎯 TIPS DE DESARROLLO

### Ver logs específicos con filtro
```bash
docker-compose logs backend | grep "Error"
docker-compose logs database | grep "FATAL"
```

### Ejecutar comando npm en el backend sin entrar al contenedor
```bash
docker-compose exec backend npm run test
```

### Ver variables de entorno de un contenedor
```bash
docker-compose exec backend env
```

---

**💡 Tip**: Guarda estos comandos como alias en tu .bashrc o .zshrc para acceso rápido!