const express = require('express');
const router = express.Router();
const DashboardController = require('../controllers/dashboardController');
const { authenticateToken, isAdmin } = require('../middlewares/authMiddleware');

/**
 * @route   GET /api/dashboard/summary
 * @desc    Obtener resumen general del dashboard
 * @access  Private
 */
router.get('/summary', authenticateToken, DashboardController.getGeneralSummary);

/**
 * @route   GET /api/dashboard/sections
 * @desc    Obtener dashboard por secciones
 * @access  Private
 */
router.get('/sections', authenticateToken, DashboardController.getBySection);

/**
 * @route   GET /api/dashboard/urgent
 * @desc    Obtener tareas urgentes y retrasadas
 * @access  Private
 */
router.get('/urgent', authenticateToken, DashboardController.getUrgentTasks);

/**
 * @route   GET /api/dashboard/stats
 * @desc    Obtener estadísticas por periodo (day/week/month)
 * @access  Private
 * @query   period, start_date, end_date
 */
router.get('/stats', authenticateToken, DashboardController.getStatsByPeriod);

/**
 * @route   GET /api/dashboard/revenue
 * @desc    Obtener ingresos por sección
 * @access  Private
 * @query   start_date, end_date
 */
router.get('/revenue', authenticateToken, DashboardController.getRevenueBySection);

/**
 * @route   GET /api/dashboard/tags
 * @desc    Obtener estadísticas de etiquetas
 * @access  Private
 */
router.get('/tags', authenticateToken, DashboardController.getTagStats);

/**
 * @route   GET /api/dashboard/clients
 * @desc    Obtener top clientes
 * @access  Private (Admin only)
 * @query   limit
 */
router.get('/clients', authenticateToken, isAdmin, DashboardController.getTopClients);

/**
 * @route   GET /api/dashboard/performance
 * @desc    Obtener rendimiento por usuario
 * @access  Private (Admin only)
 * @query   start_date, end_date
 */
router.get('/performance', authenticateToken, isAdmin, DashboardController.getUserPerformance);

/**
 * @route   GET /api/dashboard/activity
 * @desc    Obtener log de actividad
 * @access  Private (Admin only)
 * @query   limit, user_id
 */
router.get('/activity', authenticateToken, isAdmin, DashboardController.getActivityLog);

/**
 * @route   GET /api/dashboard/monthly
 * @desc    Obtener estadísticas mensuales
 * @access  Private
 * @query   months
 */
router.get('/monthly', authenticateToken, DashboardController.getMonthlyStats);

module.exports = router;