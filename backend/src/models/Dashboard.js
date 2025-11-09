const db = require('../config/database');

class DashboardModel {
    // Obtener dashboard por secciones
    static async getBySection() {
        const query = 'SELECT * FROM vw_dashboard_by_section';
        const result = await db.query(query);
        return result.rows;
    }

    // Obtener tareas urgentes y retrasadas
    static async getUrgentAndDelayed() {
        const query = 'SELECT * FROM vw_urgent_delayed_tasks';
        const result = await db.query(query);
        return result.rows;
    }

    // Obtener estadísticas mensuales
    static async getMonthlyStats(months = 12) {
        const query = `
            SELECT * FROM vw_monthly_stats 
            LIMIT $1
        `;
        const result = await db.query(query, [months]);
        return result.rows;
    }

    // Obtener estadísticas por periodo
    static async getStatsByPeriod(period = 'month', startDate, endDate) {
        let groupBy;

        switch(period) {
            case 'day':
                groupBy = "DATE_TRUNC('day', t.created_at)";
                break;
            case 'week':
                groupBy = "DATE_TRUNC('week', t.created_at)";
                break;
            case 'month':
            default:
                groupBy = "DATE_TRUNC('month', t.created_at)";
                break;
        }

        const query = `
            SELECT 
                ${groupBy} AS period,
                COUNT(t.id) AS tasks_created,
                COUNT(CASE WHEN t.is_completed = TRUE THEN 1 END) AS tasks_completed,
                SUM(t.job_cost) AS total_revenue,
                SUM(t.total_paid) AS total_collected,
                SUM(t.balance) AS pending_collection,
                COUNT(DISTINCT t.created_by) AS active_users
            FROM tasks t
            WHERE t.created_at BETWEEN $1 AND $2
            GROUP BY ${groupBy}
            ORDER BY period DESC
        `;

        const result = await db.query(query, [startDate, endDate]);
        return result.rows;
    }

    // Obtener ingresos por sección
    static async getRevenueBySection(startDate, endDate) {
        const query = `
            SELECT 
                ts.name AS section_name,
                ts.color AS section_color,
                COUNT(t.id) AS task_count,
                SUM(t.job_cost) AS total_revenue,
                SUM(t.total_paid) AS total_collected,
                SUM(t.balance) AS pending_collection
            FROM task_sections ts
            LEFT JOIN tasks t ON ts.id = t.section_id 
                AND t.created_at BETWEEN $1 AND $2
                AND t.is_archived = FALSE
            GROUP BY ts.id, ts.name, ts.color
            ORDER BY total_revenue DESC NULLS LAST
        `;

        const result = await db.query(query, [startDate, endDate]);
        return result.rows;
    }

    // Obtener estadísticas de etiquetas
    static async getTagStats() {
        const query = 'SELECT * FROM vw_stats_by_tag';
        const result = await db.query(query);
        return result.rows;
    }

    // Obtener resumen general
    static async getGeneralSummary() {
        const query = `
            SELECT 
                -- Tareas
                COUNT(*) FILTER (WHERE is_archived = FALSE) AS total_active_tasks,
                COUNT(*) FILTER (WHERE is_completed = TRUE AND is_archived = FALSE) AS completed_tasks,
                COUNT(*) FILTER (WHERE is_completed = FALSE AND is_archived = FALSE) AS pending_tasks,
                COUNT(*) FILTER (WHERE delivery_date < CURRENT_DATE AND is_completed = FALSE) AS overdue_tasks,
                COUNT(*) FILTER (WHERE delivery_date = CURRENT_DATE AND is_completed = FALSE) AS due_today,
                
                -- Financiero
                SUM(job_cost) FILTER (WHERE is_archived = FALSE) AS total_revenue,
                SUM(total_paid) FILTER (WHERE is_archived = FALSE) AS total_collected,
                SUM(balance) FILTER (WHERE is_archived = FALSE) AS pending_collection,
                
                -- Este mes
                COUNT(*) FILTER (WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)) AS tasks_this_month,
                SUM(job_cost) FILTER (WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', CURRENT_DATE)) AS revenue_this_month,
                
                -- Esta semana
                COUNT(*) FILTER (WHERE DATE_TRUNC('week', created_at) = DATE_TRUNC('week', CURRENT_DATE)) AS tasks_this_week,
                SUM(job_cost) FILTER (WHERE DATE_TRUNC('week', created_at) = DATE_TRUNC('week', CURRENT_DATE)) AS revenue_this_week,
                
                -- Hoy
                COUNT(*) FILTER (WHERE DATE_TRUNC('day', created_at) = DATE_TRUNC('day', CURRENT_DATE)) AS tasks_today,
                SUM(job_cost) FILTER (WHERE DATE_TRUNC('day', created_at) = DATE_TRUNC('day', CURRENT_DATE)) AS revenue_today
            FROM tasks
        `;

        const result = await db.query(query);
        return result.rows[0];
    }

    // Obtener top clientes
    static async getTopClients(limit = 10) {
        const query = `
            SELECT 
                client_name,
                COUNT(*) AS task_count,
                SUM(job_cost) AS total_spent,
                SUM(total_paid) AS total_paid,
                SUM(balance) AS pending_balance
            FROM tasks
            WHERE is_archived = FALSE
            GROUP BY client_name
            ORDER BY total_spent DESC
            LIMIT $1
        `;

        const result = await db.query(query, [limit]);
        return result.rows;
    }

    // Obtener rendimiento por usuario
    static async getUserPerformance(startDate, endDate) {
        const query = `
            SELECT 
                u.username,
                COUNT(t.id) AS tasks_created,
                COUNT(CASE WHEN t.is_completed = TRUE THEN 1 END) AS tasks_completed,
                SUM(t.job_cost) AS total_value,
                COUNT(DISTINCT tp.id) AS payments_received
            FROM users u
            LEFT JOIN tasks t ON u.id = t.created_by 
                AND t.created_at BETWEEN $1 AND $2
            LEFT JOIN task_payments tp ON u.id = tp.received_by
                AND tp.created_at BETWEEN $1 AND $2
            WHERE u.is_active = TRUE
            GROUP BY u.id, u.username
            ORDER BY tasks_created DESC
        `;

        const result = await db.query(query, [startDate, endDate]);
        return result.rows;
    }

    // Obtener log de actividad
    static async getActivityLog(limit = 100, userId = null) {
        let query = `
            SELECT 
                al.*,
                u.username,
                t.job_name AS task_name
            FROM activity_log al
            LEFT JOIN users u ON al.user_id = u.id
            LEFT JOIN tasks t ON al.task_id = t.id
            WHERE 1=1
        `;

        const params = [];
        let paramIndex = 1;

        if (userId) {
            query += ` AND al.user_id = $${paramIndex}`;
            params.push(userId);
            paramIndex++;
        }

        query += ` ORDER BY al.created_at DESC LIMIT $${paramIndex}`;
        params.push(limit);

        const result = await db.query(query, params);
        return result.rows;
    }
}

module.exports = DashboardModel;