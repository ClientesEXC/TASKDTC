# 🚀 Guía Rápida de Inicio

## ⚡ Inicio Rápido (3 pasos)

### 1️⃣ Iniciar todos los servicios

```bash
cd auth-system
docker-compose up --build
```

Espera a que todos los servicios estén listos (verás mensajes de confirmación).

### 2️⃣ Crear el primer usuario ADMIN

Opción A - Usando curl:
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

Opción B - Desde el navegador:
1. Ve a http://localhost/register
2. Completa el formulario
3. Para hacer el usuario ADMIN, usa el panel de admin después

### 3️⃣ Acceder a la aplicación

```
Frontend: http://localhost
Backend API: http://localhost:3000
Base de datos: localhost:5432
```

## 🔐 Credenciales por defecto

Si usaste el curl del paso 2:
- **Usuario**: admin
- **Contraseña**: Admin123!

## 📱 URLs importantes

- **Login**: http://localhost/login
- **Registro**: http://localhost/register
- **Dashboard**: http://localhost/dashboard (requiere login)
- **Admin Panel**: http://localhost/admin (solo ADMIN)
- **API Health**: http://localhost:3000/health

## 🛑 Detener los servicios

```bash
docker-compose down
```

## 🔄 Reiniciar servicios

```bash
docker-compose restart
```

## 📊 Ver logs en tiempo real

```bash
# Todos los servicios
docker-compose logs -f

# Solo backend
docker-compose logs -f backend

# Solo frontend
docker-compose logs -f frontend

# Solo base de datos
docker-compose logs -f database
```

## 🐛 Solución de problemas comunes

### Error: Puerto ya en uso
```bash
# Ver qué está usando el puerto 80
sudo lsof -i :80

# Ver qué está usando el puerto 3000
sudo lsof -i :3000

# Detener todos los servicios de Docker
docker-compose down
```

### Error: Base de datos no conecta
```bash
# Reiniciar solo la base de datos
docker-compose restart database

# Ver logs de la base de datos
docker-compose logs database
```

### Error: Frontend no carga
```bash
# Verificar que el backend esté funcionando
curl http://localhost:3000/health

# Reconstruir el frontend
docker-compose up --build frontend
```

## 🎯 Flujo de trabajo típico

1. **Desarrollo**:
    - Edita archivos en tu editor
    - Los cambios se reflejan automáticamente (hot reload)

2. **Testing**:
    - Prueba los endpoints con curl o Postman
    - Verifica la UI en el navegador

3. **Producción**:
    - Cambia `NODE_ENV=production` en docker-compose.yml
    - Actualiza JWT_SECRET con una clave segura
    - Usa contraseñas seguras para la base de datos

## 📖 Documentación completa

Lee el archivo `README.md` para documentación detallada.

---

**¡Listo para usar! 🎉**