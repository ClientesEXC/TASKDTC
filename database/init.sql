-- =============================================
-- SISTEMA DE AUTENTICACIÓN - SCHEMA DATABASE
-- =============================================

-- Crear extensión para UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabla de roles
CREATE TABLE IF NOT EXISTS roles (
                                     id SERIAL PRIMARY KEY,
                                     name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- Insertar roles predeterminados
INSERT INTO roles (name, description) VALUES
                                          ('ADMIN', 'Administrador con acceso completo al sistema'),
                                          ('USER', 'Usuario estándar con acceso limitado')
    ON CONFLICT (name) DO NOTHING;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
                                     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id INTEGER NOT NULL REFERENCES roles(id),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
    );

-- Tabla de sesiones (opcional pero recomendado para seguridad)
CREATE TABLE IF NOT EXISTS sessions (
                                        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- Índices para mejorar el rendimiento
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role_id ON users(role_id);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);

-- =============================================
-- VISTAS PARA EL BACKEND
-- =============================================

-- Vista de usuarios con información de rol
CREATE OR REPLACE VIEW vw_users_detail AS
SELECT
    u.id,
    u.username,
    u.email,
    u.is_active,
    r.name AS role_name,
    r.description AS role_description,
    u.created_at,
    u.updated_at,
    u.last_login,
    CASE
        WHEN u.last_login > NOW() - INTERVAL '30 days' THEN 'Activo'
    WHEN u.last_login IS NULL THEN 'Nunca ingresó'
    ELSE 'Inactivo'
END AS user_status
FROM users u
INNER JOIN roles r ON u.role_id = r.id
ORDER BY u.created_at DESC;

-- Vista de sesiones activas
CREATE OR REPLACE VIEW vw_active_sessions AS
SELECT
    s.id AS session_id,
    u.username,
    u.email,
    r.name AS role_name,
    s.ip_address,
    s.created_at AS login_time,
    s.expires_at,
    EXTRACT(EPOCH FROM (s.expires_at - NOW())) / 60 AS minutes_remaining
FROM sessions s
         INNER JOIN users u ON s.user_id = u.id
         INNER JOIN roles r ON u.role_id = r.id
WHERE s.expires_at > NOW()
ORDER BY s.created_at DESC;

-- Vista de estadísticas de usuarios
CREATE OR REPLACE VIEW vw_user_statistics AS
SELECT
    r.name AS role_name,
    COUNT(u.id) AS total_users,
    COUNT(CASE WHEN u.is_active = TRUE THEN 1 END) AS active_users,
    COUNT(CASE WHEN u.is_active = FALSE THEN 1 END) AS inactive_users,
    COUNT(CASE WHEN u.last_login > NOW() - INTERVAL '7 days' THEN 1 END) AS users_last_week
FROM roles r
         LEFT JOIN users u ON r.id = u.role_id
GROUP BY r.name;

-- =============================================
-- FUNCIONES Y TRIGGERS
-- =============================================

-- Función para actualizar el timestamp de updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para actualizar updated_at en users
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Función para limpiar sesiones expiradas (ejecutar periódicamente)
CREATE OR REPLACE FUNCTION clean_expired_sessions()
RETURNS INTEGER AS $$
DECLARE
deleted_count INTEGER;
BEGIN
DELETE FROM sessions WHERE expires_at < NOW();
GET DIAGNOSTICS deleted_count = ROW_COUNT;
RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- INSERTAR USUARIO ADMIN POR DEFECTO
-- Contraseña: Admin123! (debe ser hasheada en la aplicación)
-- =============================================
-- NOTA: Este usuario debe ser creado desde la aplicación
-- para que la contraseña sea hasheada correctamente

-- Comentario para documentación
COMMENT ON TABLE users IS 'Tabla principal de usuarios del sistema';
COMMENT ON TABLE roles IS 'Roles disponibles en el sistema';
COMMENT ON TABLE sessions IS 'Sesiones activas de usuarios';
COMMENT ON VIEW vw_users_detail IS 'Vista detallada de usuarios con información de rol';
COMMENT ON VIEW vw_active_sessions IS 'Vista de sesiones activas en el sistema';
COMMENT ON VIEW vw_user_statistics IS 'Estadísticas generales de usuarios por rol';