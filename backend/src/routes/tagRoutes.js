const express = require('express');
const router = express.Router();
const TagController = require('../controllers/tagController');
const { authenticateToken, isAdmin } = require('../middlewares/authMiddleware');

/**
 * @route   GET /api/tags
 * @desc    Obtener todas las etiquetas
 * @access  Private
 */
router.get('/', authenticateToken, TagController.getAll);

/**
 * @route   GET /api/tags/stats
 * @desc    Obtener estadísticas de etiquetas
 * @access  Private
 */
router.get('/stats', authenticateToken, TagController.getStats);

/**
 * @route   POST /api/tags
 * @desc    Crear nueva etiqueta
 * @access  Private (Admin only)
 */
router.post('/', authenticateToken, isAdmin, TagController.create);

/**
 * @route   PUT /api/tags/:id
 * @desc    Actualizar etiqueta
 * @access  Private (Admin only)
 */
router.put('/:id', authenticateToken, isAdmin, TagController.update);

/**
 * @route   DELETE /api/tags/:id
 * @desc    Eliminar etiqueta
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticateToken, isAdmin, TagController.delete);

module.exports = router;