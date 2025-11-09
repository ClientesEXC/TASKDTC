const express = require('express');
const router = express.Router();
const NotificationController = require('../controllers/notificationController');
const { authenticateToken } = require('../middlewares/authMiddleware');

/**
 * @route   GET /api/notifications
 * @desc    Obtener mis notificaciones
 * @access  Private
 */
router.get('/', authenticateToken, NotificationController.getMyNotifications);

/**
 * @route   GET /api/notifications/unread
 * @desc    Obtener notificaciones no leídas
 * @access  Private
 */
router.get('/unread', authenticateToken, NotificationController.getUnread);

/**
 * @route   PATCH /api/notifications/:id/read
 * @desc    Marcar notificación como leída
 * @access  Private
 */
router.patch('/:id/read', authenticateToken, NotificationController.markAsRead);

/**
 * @route   PATCH /api/notifications/read-all
 * @desc    Marcar todas las notificaciones como leídas
 * @access  Private
 */
router.patch('/read-all', authenticateToken, NotificationController.markAllAsRead);

/**
 * @route   DELETE /api/notifications/:id
 * @desc    Eliminar notificación
 * @access  Private
 */
router.delete('/:id', authenticateToken, NotificationController.delete);

module.exports = router;