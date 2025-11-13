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
-- Usuario: usuario123
-- Contraseña: usuario123
-- =============================================

-- Insertar usuario admin por defecto
INSERT INTO users (username, email, password_hash, role_id, is_active)
SELECT
    'usuario123',
    'admin@sistema.com',
    '$2b$10$H3jiTkSuLDjMlX7xsZjZdOP/cnjhdmwsT1DmBVXmV0mktRXbkeTLK',
    (SELECT id FROM roles WHERE name = 'ADMIN'),
    TRUE
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE username = 'usuario123'
)

-- Comentario para documentación
COMMENT ON TABLE users IS 'Tabla principal de usuarios del sistema';
COMMENT ON TABLE roles IS 'Roles disponibles en el sistema';
COMMENT ON TABLE sessions IS 'Sesiones activas de usuarios';
COMMENT ON VIEW vw_users_detail IS 'Vista detallada de usuarios con información de rol';
COMMENT ON VIEW vw_active_sessions IS 'Vista de sesiones activas en el sistema';
COMMENT ON VIEW vw_user_statistics IS 'Estadísticas generales de usuarios por rol';

-- =============================================
-- SISTEMA DE GESTIÓN DE TAREAS - EXTENSIÓN
-- =============================================

-- ==========================================
-- TABLAS PARA SECCIONES Y ETIQUETAS
-- ==========================================

-- Tabla de secciones (estados de las tareas)
CREATE TABLE IF NOT EXISTS task_sections (
                                             id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    order_position INTEGER DEFAULT 0,
    color VARCHAR(7) DEFAULT '#3498db',
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- Insertar secciones por defecto
INSERT INTO task_sections (name, description, color, order_position) VALUES
                                                                         ('Cotizaciones', 'Trabajos en proceso de cotización', '#f39c12', 1),
                                                                         ('En Proceso', 'Trabajos actualmente en desarrollo', '#3498db', 2),
                                                                         ('Terminado', 'Trabajos completados pendientes de entrega', '#2ecc71', 3),
                                                                         ('Entregado', 'Trabajos entregados al cliente', '#27ae60', 4)
    ON CONFLICT DO NOTHING;

-- Tabla de etiquetas
CREATE TABLE IF NOT EXISTS task_tags (
                                         id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    color VARCHAR(7) NOT NULL DEFAULT '#3498db',
    description TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- Insertar etiquetas por defecto
INSERT INTO task_tags (name, color, description) VALUES
                                                     ('Urgente', '#e74c3c', 'Tarea de alta prioridad'),
                                                     ('Normal', '#3498db', 'Prioridad estándar'),
                                                     ('Baja Prioridad', '#95a5a6', 'Puede esperar')
    ON CONFLICT (name) DO NOTHING;

-- ==========================================
-- TABLA PRINCIPAL DE TAREAS
-- ==========================================

CREATE TABLE IF NOT EXISTS tasks (
                                     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Información del cliente y trabajo
    client_name VARCHAR(255) NOT NULL,
    job_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),

    -- Estado y sección
    section_id UUID NOT NULL REFERENCES task_sections(id),

    -- Usuario asignado
    created_by UUID NOT NULL REFERENCES users(id),
    assigned_to UUID REFERENCES users(id),

    -- Información financiera
    job_cost DECIMAL(10, 2) NOT NULL DEFAULT 0,
    total_paid DECIMAL(10, 2) DEFAULT 0,
    balance DECIMAL(10, 2) GENERATED ALWAYS AS (job_cost - COALESCE(total_paid, 0)) STORED,

    -- Etiqueta
    tag_id UUID REFERENCES task_tags(id),

    -- Fechas
    delivery_date DATE,
    completed_at TIMESTAMP,
    archived_at TIMESTAMP,

    -- Estado
    is_completed BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    priority_score INTEGER DEFAULT 0,

    -- Imagen de referencia
    reference_image VARCHAR(500),

    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- ==========================================
-- TABLAS RELACIONADAS A TAREAS
-- ==========================================

-- Tabla de abonos
CREATE TABLE IF NOT EXISTS task_payments (
                                             id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    received_by UUID NOT NULL REFERENCES users(id),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- Tabla de comentarios
CREATE TABLE IF NOT EXISTS task_comments (
                                             id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- Tabla de subtareas
CREATE TABLE IF NOT EXISTS task_subtasks (
                                             id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    is_completed BOOLEAN DEFAULT FALSE,
    completed_by UUID REFERENCES users(id),
    completed_at TIMESTAMP,
    order_position INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- ==========================================
-- SISTEMA DE CAMPOS PERSONALIZADOS
-- ==========================================

-- Tabla de definición de campos personalizados
CREATE TABLE IF NOT EXISTS custom_fields (
                                             id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    field_name VARCHAR(100) NOT NULL UNIQUE,
    field_label VARCHAR(255) NOT NULL,
    field_type VARCHAR(50) NOT NULL, -- 'text', 'number', 'date', 'textarea', 'select', 'checkbox'
    field_options TEXT, -- JSON string para opciones de select
    is_required BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    order_position INTEGER DEFAULT 0,
    default_value TEXT,
    placeholder TEXT,
    help_text TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- Tabla de valores de campos personalizados por tarea
CREATE TABLE IF NOT EXISTS task_custom_field_values (
                                                        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    field_id UUID NOT NULL REFERENCES custom_fields(id) ON DELETE CASCADE,
    field_value TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(task_id, field_id)
    );

-- Índices para campos personalizados
CREATE INDEX idx_custom_fields_active ON custom_fields(is_active);
CREATE INDEX idx_custom_fields_order ON custom_fields(order_position);
CREATE INDEX idx_task_custom_values_task ON task_custom_field_values(task_id);
CREATE INDEX idx_task_custom_values_field ON task_custom_field_values(field_id);

-- Trigger para actualizar updated_at en custom_fields
CREATE TRIGGER update_custom_fields_updated_at BEFORE UPDATE ON custom_fields
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger para actualizar updated_at en task_custom_field_values
CREATE TRIGGER update_task_custom_values_updated_at BEFORE UPDATE ON task_custom_field_values
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ==========================================
-- TABLA DE NOTIFICACIONES
-- ==========================================

CREATE TABLE IF NOT EXISTS notifications (
                                             id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- 'task_created', 'task_updated', 'task_completed', 'comment_added', 'payment_added'
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- ==========================================
-- TABLA DE ACTIVIDAD/LOG
-- ==========================================

CREATE TABLE IF NOT EXISTS activity_log (
                                            id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL, -- 'created', 'updated', 'deleted', 'completed', 'archived'
    entity_type VARCHAR(50) NOT NULL, -- 'task', 'comment', 'payment', 'subtask'
    entity_id UUID,
    details JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

-- ==========================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ==========================================

CREATE INDEX idx_tasks_section ON tasks(section_id);
CREATE INDEX idx_tasks_created_by ON tasks(created_by);
CREATE INDEX idx_tasks_assigned_to ON tasks(assigned_to);
CREATE INDEX idx_tasks_tag ON tasks(tag_id);
CREATE INDEX idx_tasks_delivery_date ON tasks(delivery_date);
CREATE INDEX idx_tasks_completed ON tasks(is_completed);
CREATE INDEX idx_tasks_archived ON tasks(is_archived);
CREATE INDEX idx_tasks_client_name ON tasks(client_name);
CREATE INDEX idx_tasks_job_name ON tasks(job_name);
CREATE INDEX idx_tasks_phone ON tasks(phone);

CREATE INDEX idx_task_payments_task ON task_payments(task_id);
CREATE INDEX idx_task_payments_date ON task_payments(payment_date);
CREATE INDEX idx_task_comments_task ON task_comments(task_id);
CREATE INDEX idx_task_subtasks_task ON task_subtasks(task_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_activity_log_user ON activity_log(user_id);
CREATE INDEX idx_activity_log_task ON activity_log(task_id);

-- ==========================================
-- VISTAS PARA EL SISTEMA
-- ==========================================

-- Vista completa de tareas con información relacionada
CREATE OR REPLACE VIEW vw_tasks_complete AS
SELECT
    t.*,
    ts.name AS section_name,
    ts.color AS section_color,
    tt.name AS tag_name,
    tt.color AS tag_color,
    u_creator.username AS created_by_username,
    u_assigned.username AS assigned_to_username,
    COUNT(DISTINCT tc.id) AS comments_count,
    COUNT(DISTINCT tsub.id) AS subtasks_count,
    COUNT(DISTINCT CASE WHEN tsub.is_completed = TRUE THEN tsub.id END) AS completed_subtasks_count,
    COALESCE(SUM(tp.amount), 0) AS total_payments,
    CASE
        WHEN t.delivery_date < CURRENT_DATE AND t.is_completed = FALSE THEN 'overdue'
        WHEN t.delivery_date = CURRENT_DATE AND t.is_completed = FALSE THEN 'today'
        WHEN t.delivery_date <= CURRENT_DATE + INTERVAL '3 days' AND t.is_completed = FALSE THEN 'upcoming'
    ELSE 'normal'
END AS urgency_status
FROM tasks t
LEFT JOIN task_sections ts ON t.section_id = ts.id
LEFT JOIN task_tags tt ON t.tag_id = tt.id
LEFT JOIN users u_creator ON t.created_by = u_creator.id
LEFT JOIN users u_assigned ON t.assigned_to = u_assigned.id
LEFT JOIN task_comments tc ON t.id = tc.task_id
LEFT JOIN task_subtasks tsub ON t.id = tsub.task_id
LEFT JOIN task_payments tp ON t.id = tp.task_id
WHERE t.is_archived = FALSE
GROUP BY t.id, ts.id, tt.id, u_creator.id, u_assigned.id
ORDER BY
    CASE
        WHEN t.delivery_date < CURRENT_DATE THEN 1
        WHEN t.delivery_date = CURRENT_DATE THEN 2
        ELSE 3
END,
    t.delivery_date ASC NULLS LAST;

-- Vista de tareas archivadas
CREATE OR REPLACE VIEW vw_tasks_archived AS
SELECT
    t.*,
    ts.name AS section_name,
    tt.name AS tag_name,
    u.username AS created_by_username
FROM tasks t
         LEFT JOIN task_sections ts ON t.section_id = ts.id
         LEFT JOIN task_tags tt ON t.tag_id = tt.id
         LEFT JOIN users u ON t.created_by = u.id
WHERE t.is_archived = TRUE
ORDER BY t.archived_at DESC;

-- Vista de dashboard por sección
CREATE OR REPLACE VIEW vw_dashboard_by_section AS
SELECT
    ts.name AS section_name,
    ts.color AS section_color,
    COUNT(t.id) AS total_tasks,
    SUM(t.job_cost) AS total_value,
    SUM(t.total_paid) AS total_paid,
    SUM(t.balance) AS total_balance
FROM task_sections ts
         LEFT JOIN tasks t ON ts.id = t.section_id AND t.is_archived = FALSE
GROUP BY ts.id, ts.name, ts.color
ORDER BY ts.order_position;

-- Vista de estadísticas por etiqueta
CREATE OR REPLACE VIEW vw_stats_by_tag AS
SELECT
    tt.name AS tag_name,
    tt.color AS tag_color,
    COUNT(t.id) AS task_count,
    SUM(t.job_cost) AS total_value
FROM task_tags tt
         LEFT JOIN tasks t ON tt.id = t.tag_id AND t.is_archived = FALSE
GROUP BY tt.id, tt.name, tt.color
ORDER BY task_count DESC;

-- Vista de tareas urgentes y retrasadas
CREATE OR REPLACE VIEW vw_urgent_delayed_tasks AS
SELECT
    t.id,
    t.client_name,
    t.job_name,
    t.delivery_date,
    ts.name AS section_name,
    u.username AS assigned_to,
    CURRENT_DATE - t.delivery_date AS days_overdue,
    CASE
        WHEN t.delivery_date < CURRENT_DATE THEN 'overdue'
        WHEN t.delivery_date = CURRENT_DATE THEN 'today'
        WHEN t.delivery_date <= CURRENT_DATE + INTERVAL '3 days' THEN 'upcoming'
END AS status
FROM tasks t
LEFT JOIN task_sections ts ON t.section_id = ts.id
LEFT JOIN users u ON t.assigned_to = u.id
WHERE t.is_completed = FALSE
  AND t.is_archived = FALSE
  AND t.delivery_date IS NOT NULL
  AND t.delivery_date <= CURRENT_DATE + INTERVAL '7 days'
ORDER BY t.delivery_date ASC;

-- Vista de estadísticas mensuales
CREATE OR REPLACE VIEW vw_monthly_stats AS
SELECT
    DATE_TRUNC('month', t.created_at) AS month,
    COUNT(t.id) AS tasks_created,
    COUNT(CASE WHEN t.is_completed = TRUE THEN 1 END) AS tasks_completed,
    SUM(t.job_cost) AS total_revenue,
    SUM(t.total_paid) AS total_collected,
    SUM(t.balance) AS pending_collection
FROM tasks t
GROUP BY DATE_TRUNC('month', t.created_at)
ORDER BY month DESC;

-- ==========================================
-- FUNCIONES Y TRIGGERS
-- ==========================================

-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para updated_at
CREATE TRIGGER update_task_sections_updated_at BEFORE UPDATE ON task_sections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_task_tags_updated_at BEFORE UPDATE ON task_tags
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_task_comments_updated_at BEFORE UPDATE ON task_comments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_task_subtasks_updated_at BEFORE UPDATE ON task_subtasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Función para actualizar total_paid en tasks
CREATE OR REPLACE FUNCTION update_task_total_paid()
RETURNS TRIGGER AS $$
BEGIN
UPDATE tasks
SET total_paid = (
    SELECT COALESCE(SUM(amount), 0)
    FROM task_payments
    WHERE task_id = NEW.task_id
)
WHERE id = NEW.task_id;
RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar total_paid al insertar/actualizar/eliminar pagos
CREATE TRIGGER trigger_update_task_total_paid
    AFTER INSERT OR UPDATE OR DELETE ON task_payments
    FOR EACH ROW
    EXECUTE FUNCTION update_task_total_paid();

-- Función para calcular prioridad de tarea
CREATE OR REPLACE FUNCTION calculate_task_priority()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.delivery_date IS NOT NULL THEN
        NEW.priority_score = EXTRACT(DAY FROM (NEW.delivery_date - CURRENT_DATE));
        IF NEW.priority_score < 0 THEN
            NEW.priority_score = -1000 + NEW.priority_score; -- Tareas vencidas tienen máxima prioridad
END IF;
ELSE
        NEW.priority_score = 9999; -- Sin fecha = menor prioridad
END IF;
RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para calcular prioridad
CREATE TRIGGER trigger_calculate_priority
    BEFORE INSERT OR UPDATE OF delivery_date ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION calculate_task_priority();

-- Función para crear notificación
CREATE OR REPLACE FUNCTION create_task_notification()
RETURNS TRIGGER AS $$
DECLARE
notification_title VARCHAR(255);
    notification_message TEXT;
    target_users UUID[];
BEGIN
    -- Determinar el tipo de notificación y usuarios objetivo
    IF TG_OP = 'INSERT' THEN
        notification_title = 'Nueva tarea creada';
        notification_message = 'Se ha creado la tarea: ' || NEW.job_name;
        -- Notificar a todos los usuarios activos
SELECT ARRAY_AGG(id) INTO target_users FROM users WHERE is_active = TRUE;
ELSIF TG_OP = 'UPDATE' THEN
        IF NEW.is_completed = TRUE AND OLD.is_completed = FALSE THEN
            notification_title = 'Tarea completada';
            notification_message = 'La tarea "' || NEW.job_name || '" ha sido completada';
SELECT ARRAY_AGG(id) INTO target_users FROM users WHERE is_active = TRUE;
END IF;
END IF;

    -- Insertar notificaciones
    IF target_users IS NOT NULL THEN
        INSERT INTO notifications (user_id, task_id, type, title, message, created_by)
SELECT
    unnest(target_users),
    NEW.id,
    'task_' || LOWER(TG_OP),
    notification_title,
    notification_message,
    NEW.created_by;
END IF;

RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para notificaciones de tareas
CREATE TRIGGER trigger_task_notification
    AFTER INSERT OR UPDATE ON tasks
                        FOR EACH ROW
                        EXECUTE FUNCTION create_task_notification();

-- Función para registrar actividad
CREATE OR REPLACE FUNCTION log_activity()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO activity_log (user_id, task_id, action, entity_type, entity_id)
        VALUES (NEW.created_by, NEW.task_id, 'created', TG_TABLE_NAME, NEW.id);
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO activity_log (user_id, task_id, action, entity_type, entity_id)
        VALUES (NEW.created_by, NEW.task_id, 'updated', TG_TABLE_NAME, NEW.id);
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO activity_log (user_id, task_id, action, entity_type, entity_id)
        VALUES (OLD.created_by, OLD.task_id, 'deleted', TG_TABLE_NAME, OLD.id);
END IF;
RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ==========================================
-- COMENTARIOS DE DOCUMENTACIÓN
-- ==========================================

COMMENT ON TABLE tasks IS 'Tabla principal de tareas del sistema de gestión';
COMMENT ON TABLE task_sections IS 'Secciones/estados personalizables para las tareas';
COMMENT ON TABLE task_tags IS 'Etiquetas para categorizar tareas';
COMMENT ON TABLE task_payments IS 'Registro de abonos y pagos de tareas';
COMMENT ON TABLE task_comments IS 'Comentarios de seguimiento en tareas';
COMMENT ON TABLE task_subtasks IS 'Subtareas dentro de una tarea principal';
COMMENT ON TABLE notifications IS 'Sistema de notificaciones estilo Facebook';
COMMENT ON TABLE activity_log IS 'Log de todas las actividades del sistema';
