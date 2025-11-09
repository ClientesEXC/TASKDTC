const NotificationModel = require('../models/Notification');

class NotificationController {
    // Obtener mis notificaciones
    static async getMyNotifications(req, res) {
        try {
            const limit = req.query.limit || 50;
            const notifications = await NotificationModel.getByUserId(req.user.id, limit);

            res.status(200).json({
                success: true,
                data: notifications
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener notificaciones',
                error: error.message
            });
        }
    }

    // Obtener notificaciones no leídas
    static async getUnread(req, res) {
        try {
            const notifications = await NotificationModel.getUnread(req.user.id);
            const count = await NotificationModel.countUnread(req.user.id);

            res.status(200).json({
                success: true,
                data: {
                    notifications,
                    unread_count: count
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener notificaciones no leídas',
                error: error.message
            });
        }
    }

    // Marcar notificación como leída
    static async markAsRead(req, res) {
        try {
            const { id } = req.params;
            const notification = await NotificationModel.markAsRead(id);

            res.status(200).json({
                success: true,
                message: 'Notificación marcada como leída',
                data: notification
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al marcar notificación',
                error: error.message
            });
        }
    }

    // Marcar todas como leídas
    static async markAllAsRead(req, res) {
        try {
            const notifications = await NotificationModel.markAllAsRead(req.user.id);

            res.status(200).json({
                success: true,
                message: 'Todas las notificaciones marcadas como leídas',
                data: notifications
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al marcar todas las notificaciones',
                error: error.message
            });
        }
    }

    // Eliminar notificación
    static async delete(req, res) {
        try {
            const { id } = req.params;
            const notification = await NotificationModel.delete(id);

            res.status(200).json({
                success: true,
                message: 'Notificación eliminada',
                data: notification
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al eliminar notificación',
                error: error.message
            });
        }
    }
}

module.exports = NotificationController;