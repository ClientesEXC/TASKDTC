const express = require('express');
const router = express.Router();
const SectionController = require('../controllers/sectionController');
const { authenticateToken, isAdmin } = require('../middlewares/authMiddleware');

/**
 * @route   GET /api/sections
 * @desc    Obtener todas las secciones
 * @access  Private
 */
router.get('/', authenticateToken, SectionController.getAll);

/**
 * @route   GET /api/sections/:id
 * @desc    Obtener sección por ID
 * @access  Private
 */
router.get('/:id', authenticateToken, SectionController.getById);

/**
 * @route   POST /api/sections
 * @desc    Crear nueva sección
 * @access  Private (Admin only)
 */
router.post('/', authenticateToken, isAdmin, SectionController.create);

/**
 * @route   PUT /api/sections/:id
 * @desc    Actualizar sección
 * @access  Private (Admin only)
 */
router.put('/:id', authenticateToken, isAdmin, SectionController.update);

/**
 * @route   POST /api/sections/reorder
 * @desc    Reordenar secciones
 * @access  Private (Admin only)
 */
router.post('/reorder', authenticateToken, isAdmin, SectionController.reorder);

/**
 * @route   DELETE /api/sections/:id
 * @desc    Eliminar sección
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticateToken, isAdmin, SectionController.delete);

module.exports = router;