const db = require('../config/database');

class NotificationModel {
    // Crear notificación
    static async create(notificationData) {
        const { user_id, task_id, type, title, message, created_by } = notificationData;

        const query = `
            INSERT INTO notifications (user_id, task_id, type, title, message, created_by)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *
        `;

        const result = await db.query(query, [
            user_id,
            task_id || null,
            type,
            title,
            message,
            created_by || null
        ]);

        return result.rows[0];
    }

    // Obtener notificaciones de un usuario
    static async getByUserId(userId, limit = 50) {
        const query = `
            SELECT 
                n.*,
                t.job_name AS task_name,
                u.username AS created_by_username
            FROM notifications n
            LEFT JOIN tasks t ON n.task_id = t.id
            LEFT JOIN users u ON n.created_by = u.id
            WHERE n.user_id = $1
            ORDER BY n.created_at DESC
            LIMIT $2
        `;
        const result = await db.query(query, [userId, limit]);
        return result.rows;
    }

    // Obtener notificaciones no leídas
    static async getUnread(userId) {
        const query = `
            SELECT 
                n.*,
                t.job_name AS task_name,
                u.username AS created_by_username
            FROM notifications n
            LEFT JOIN tasks t ON n.task_id = t.id
            LEFT JOIN users u ON n.created_by = u.id
            WHERE n.user_id = $1 AND n.is_read = FALSE
            ORDER BY n.created_at DESC
        `;
        const result = await db.query(query, [userId]);
        return result.rows;
    }

    // Contar notificaciones no leídas
    static async countUnread(userId) {
        const query = 'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = FALSE';
        const result = await db.query(query, [userId]);
        return parseInt(result.rows[0].count);
    }

    // Marcar como leída
    static async markAsRead(notificationId) {
        const query = `
            UPDATE notifications 
            SET is_read = TRUE
            WHERE id = $1
            RETURNING *
        `;
        const result = await db.query(query, [notificationId]);
        return result.rows[0];
    }

    // Marcar todas como leídas
    static async markAllAsRead(userId) {
        const query = `
            UPDATE notifications 
            SET is_read = TRUE
            WHERE user_id = $1 AND is_read = FALSE
            RETURNING *
        `;
        const result = await db.query(query, [userId]);
        return result.rows;
    }

    // Eliminar notificación
    static async delete(notificationId) {
        const query = 'DELETE FROM notifications WHERE id = $1 RETURNING *';
        const result = await db.query(query, [notificationId]);
        return result.rows[0];
    }

    // Crear notificación para todos los usuarios activos
    static async createForAllUsers(notificationData) {
        const { task_id, type, title, message, created_by } = notificationData;

        const query = `
            INSERT INTO notifications (user_id, task_id, type, title, message, created_by)
            SELECT id, $1, $2, $3, $4, $5
            FROM users
            WHERE is_active = TRUE
            RETURNING *
        `;

        const result = await db.query(query, [
            task_id || null,
            type,
            title,
            message,
            created_by || null
        ]);

        return result.rows;
    }
}

module.exports = NotificationModel;