const DashboardModel = require('../models/Dashboard');

class DashboardController {
    // Obtener resumen general
    static async getGeneralSummary(req, res) {
        try {
            const summary = await DashboardModel.getGeneralSummary();

            res.status(200).json({
                success: true,
                data: summary
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener resumen general',
                error: error.message
            });
        }
    }

    // Obtener dashboard por secciones
    static async getBySection(req, res) {
        try {
            const data = await DashboardModel.getBySection();

            res.status(200).json({
                success: true,
                data
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener dashboard por secciones',
                error: error.message
            });
        }
    }

    // Obtener tareas urgentes y retrasadas
    static async getUrgentTasks(req, res) {
        try {
            const tasks = await DashboardModel.getUrgentAndDelayed();

            res.status(200).json({
                success: true,
                data: tasks
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener tareas urgentes',
                error: error.message
            });
        }
    }

    // Obtener estadísticas por periodo
    static async getStatsByPeriod(req, res) {
        try {
            const { period, start_date, end_date } = req.query;

            // Fechas por defecto (último mes)
            const startDate = start_date || new Date(new Date().setMonth(new Date().getMonth() - 1));
            const endDate = end_date || new Date();

            const stats = await DashboardModel.getStatsByPeriod(
                period || 'month',
                startDate,
                endDate
            );

            res.status(200).json({
                success: true,
                data: stats
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener estadísticas por periodo',
                error: error.message
            });
        }
    }

    // Obtener ingresos por sección
    static async getRevenueBySection(req, res) {
        try {
            const { start_date, end_date } = req.query;

            // Fechas por defecto (último mes)
            const startDate = start_date || new Date(new Date().setMonth(new Date().getMonth() - 1));
            const endDate = end_date || new Date();

            const data = await DashboardModel.getRevenueBySection(startDate, endDate);

            res.status(200).json({
                success: true,
                data
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener ingresos por sección',
                error: error.message
            });
        }
    }

    // Obtener estadísticas de etiquetas
    static async getTagStats(req, res) {
        try {
            const stats = await DashboardModel.getTagStats();

            res.status(200).json({
                success: true,
                data: stats
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener estadísticas de etiquetas',
                error: error.message
            });
        }
    }

    // Obtener top clientes
    static async getTopClients(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 10;
            const clients = await DashboardModel.getTopClients(limit);

            res.status(200).json({
                success: true,
                data: clients
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener top clientes',
                error: error.message
            });
        }
    }

    // Obtener rendimiento por usuario
    static async getUserPerformance(req, res) {
        try {
            const { start_date, end_date } = req.query;

            // Fechas por defecto (último mes)
            const startDate = start_date || new Date(new Date().setMonth(new Date().getMonth() - 1));
            const endDate = end_date || new Date();

            const data = await DashboardModel.getUserPerformance(startDate, endDate);

            res.status(200).json({
                success: true,
                data
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener rendimiento de usuarios',
                error: error.message
            });
        }
    }

    // Obtener log de actividad
    static async getActivityLog(req, res) {
        try {
            const limit = parseInt(req.query.limit) || 100;
            const userId = req.query.user_id || null;

            const log = await DashboardModel.getActivityLog(limit, userId);

            res.status(200).json({
                success: true,
                data: log
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener log de actividad',
                error: error.message
            });
        }
    }

    // Obtener estadísticas mensuales
    static async getMonthlyStats(req, res) {
        try {
            const months = parseInt(req.query.months) || 12;
            const stats = await DashboardModel.getMonthlyStats(months);

            res.status(200).json({
                success: true,
                data: stats
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener estadísticas mensuales',
                error: error.message
            });
        }
    }
}

module.exports = DashboardController;