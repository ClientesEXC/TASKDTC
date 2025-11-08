const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { authenticateToken, isAdmin } = require('../middlewares/authMiddleware');

/**
 * @route   GET /api/users/profile
 * @desc    Obtener perfil del usuario actual
 * @access  Private
 */
router.get('/profile', authenticateToken, UserController.getProfile);

/**
 * @route   GET /api/users
 * @desc    Obtener todos los usuarios
 * @access  Private (Admin only)
 */
router.get('/', authenticateToken, isAdmin, UserController.getAll);

/**
 * @route   GET /api/users/statistics
 * @desc    Obtener estadísticas de usuarios
 * @access  Private (Admin only)
 */
router.get('/statistics', authenticateToken, isAdmin, UserController.getStatistics);

/**
 * @route   GET /api/users/:id
 * @desc    Obtener usuario por ID
 * @access  Private (Admin only)
 */
router.get('/:id', authenticateToken, isAdmin, UserController.getById);

/**
 * @route   POST /api/users
 * @desc    Crear nuevo usuario
 * @access  Private (Admin only)
 */
router.post('/', authenticateToken, isAdmin, UserController.create);

/**
 * @route   PUT /api/users/:id
 * @desc    Actualizar usuario
 * @access  Private (Admin or own user)
 */
router.put('/:id', authenticateToken, UserController.update);

/**
 * @route   DELETE /api/users/:id
 * @desc    Eliminar usuario
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticateToken, isAdmin, UserController.delete);

module.exports = router;