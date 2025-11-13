const express = require('express');
const router = express.Router();
const CustomFieldController = require('../controllers/customFieldController');
const { authenticateToken, isAdmin } = require('../middlewares/authMiddleware');

/**
 * @route   GET /api/custom-fields
 * @desc    Obtener todos los campos personalizados
 * @query   ?active=true para obtener solo campos activos
 * @access  Private
 */
router.get('/', authenticateToken, CustomFieldController.getAll);

/**
 * @route   GET /api/custom-fields/:id
 * @desc    Obtener campo por ID
 * @access  Private
 */
router.get('/:id', authenticateToken, CustomFieldController.getById);

/**
 * @route   POST /api/custom-fields
 * @desc    Crear nuevo campo personalizado
 * @access  Private (Admin only)
 */
router.post('/', authenticateToken, isAdmin, CustomFieldController.create);

/**
 * @route   PUT /api/custom-fields/:id
 * @desc    Actualizar campo personalizado
 * @access  Private (Admin only)
 */
router.put('/:id', authenticateToken, isAdmin, CustomFieldController.update);

/**
 * @route   POST /api/custom-fields/reorder
 * @desc    Reordenar campos personalizados
 * @access  Private (Admin only)
 */
router.post('/reorder', authenticateToken, isAdmin, CustomFieldController.reorder);

/**
 * @route   DELETE /api/custom-fields/:id
 * @desc    Eliminar campo personalizado
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticateToken, isAdmin, CustomFieldController.delete);

/**
 * @route   GET /api/custom-fields/task/:taskId/values
 * @desc    Obtener valores de campos personalizados de una tarea
 * @access  Private
 */
router.get('/task/:taskId/values', authenticateToken, CustomFieldController.getTaskFieldValues);

/**
 * @route   PUT /api/custom-fields/task/:taskId/field/:fieldId
 * @desc    Guardar valor de campo personalizado para una tarea
 * @access  Private
 */
router.put('/task/:taskId/field/:fieldId', authenticateToken, CustomFieldController.saveTaskFieldValue);

/**
 * @route   DELETE /api/custom-fields/task/:taskId/field/:fieldId
 * @desc    Eliminar valor de campo personalizado
 * @access  Private
 */
router.delete('/task/:taskId/field/:fieldId', authenticateToken, CustomFieldController.deleteTaskFieldValue);

module.exports = router;
