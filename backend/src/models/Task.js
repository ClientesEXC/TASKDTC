const db = require('../config/database');

class TaskModel {
    // Crear nueva tarea
    static async create(taskData) {
        const {
            client_name,
            job_name,
            phone,
            section_id,
            created_by,
            job_cost,
            tag_id,
            delivery_date,
            reference_image
        } = taskData;

        const query = `
            INSERT INTO tasks (
                client_name, job_name, phone, section_id, created_by,
                job_cost, tag_id, delivery_date, reference_image, assigned_to
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $5)
            RETURNING *
        `;

        const result = await db.query(query, [
            client_name,
            job_name,
            phone || null,
            section_id,
            created_by,
            job_cost || 0,
            tag_id || null,
            delivery_date || null,
            reference_image || null
        ]);

        return result.rows[0];
    }

    // Obtener todas las tareas (vista completa)
    static async getAll(filters = {}) {
        let query = 'SELECT * FROM vw_tasks_complete WHERE 1=1';
        const params = [];
        let paramIndex = 1;

        // Filtros
        if (filters.section_id) {
            query += ` AND section_id = $${paramIndex}`;
            params.push(filters.section_id);
            paramIndex++;
        }

        if (filters.tag_id) {
            query += ` AND tag_id = $${paramIndex}`;
            params.push(filters.tag_id);
            paramIndex++;
        }

        if (filters.search) {
            query += ` AND (client_name ILIKE $${paramIndex} OR job_name ILIKE $${paramIndex} OR phone ILIKE $${paramIndex})`;
            params.push(`%${filters.search}%`);
            paramIndex++;
        }

        if (filters.urgency_status) {
            query += ` AND urgency_status = $${paramIndex}`;
            params.push(filters.urgency_status);
            paramIndex++;
        }

        query += ' ORDER BY priority_score ASC, delivery_date ASC NULLS LAST';

        const result = await db.query(query, params);
        return result.rows;
    }

    // Obtener tarea por ID
    static async getById(id) {
        const query = 'SELECT * FROM vw_tasks_complete WHERE id = $1';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    // Actualizar tarea
    static async update(id, taskData) {
        const fields = [];
        const values = [];
        let paramIndex = 1;

        const allowedFields = [
            'client_name', 'job_name', 'phone', 'section_id',
            'job_cost', 'tag_id', 'delivery_date', 'reference_image', 'assigned_to'
        ];

        for (const field of allowedFields) {
            if (taskData[field] !== undefined) {
                fields.push(`${field} = $${paramIndex}`);
                values.push(taskData[field]);
                paramIndex++;
            }
        }

        if (fields.length === 0) {
            throw new Error('No hay campos para actualizar');
        }

        values.push(id);
        const query = `
            UPDATE tasks 
            SET ${fields.join(', ')}
            WHERE id = $${paramIndex}
            RETURNING *
        `;

        const result = await db.query(query, values);
        return result.rows[0];
    }

    // Mover tarea a otra sección
    static async moveToSection(taskId, sectionId) {
        const query = `
            UPDATE tasks 
            SET section_id = $1
            WHERE id = $2
            RETURNING *
        `;
        const result = await db.query(query, [sectionId, taskId]);
        return result.rows[0];
    }

    // Completar tarea
    static async complete(taskId) {
        const query = `
            UPDATE tasks 
            SET is_completed = TRUE, completed_at = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING *
        `;
        const result = await db.query(query, [taskId]);
        return result.rows[0];
    }

    // Archivar tarea
    static async archive(taskId) {
        const query = `
            UPDATE tasks 
            SET is_archived = TRUE, archived_at = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING *
        `;
        const result = await db.query(query, [taskId]);
        return result.rows[0];
    }

    // Eliminar tarea
    static async delete(taskId) {
        const query = 'DELETE FROM tasks WHERE id = $1 RETURNING *';
        const result = await db.query(query, [taskId]);
        return result.rows[0];
    }

    // Obtener tareas archivadas
    static async getArchived() {
        const query = 'SELECT * FROM vw_tasks_archived';
        const result = await db.query(query);
        return result.rows;
    }

    // Obtener tareas para calendario
    static async getForCalendar(startDate, endDate) {
        const query = `
            SELECT 
                t.id,
                t.client_name,
                t.job_name,
                t.delivery_date,
                ts.name AS section_name,
                ts.color AS section_color,
                tt.name AS tag_name,
                tt.color AS tag_color
            FROM tasks t
            LEFT JOIN task_sections ts ON t.section_id = ts.id
            LEFT JOIN task_tags tt ON t.tag_id = tt.id
            WHERE t.delivery_date BETWEEN $1 AND $2
              AND t.is_archived = FALSE
            ORDER BY t.delivery_date
        `;
        const result = await db.query(query, [startDate, endDate]);
        return result.rows;
    }

    // Obtener resumen para home
    static async getSummary() {
        const query = `
            SELECT 
                COUNT(*) FILTER (WHERE is_completed = FALSE AND is_archived = FALSE) AS active_tasks,
                COUNT(*) FILTER (WHERE is_completed = TRUE AND is_archived = FALSE) AS completed_tasks,
                COUNT(*) FILTER (WHERE delivery_date < CURRENT_DATE AND is_completed = FALSE) AS overdue_tasks,
                SUM(job_cost) FILTER (WHERE is_archived = FALSE) AS total_value,
                SUM(total_paid) FILTER (WHERE is_archived = FALSE) AS total_collected,
                SUM(balance) FILTER (WHERE is_archived = FALSE) AS pending_collection
            FROM tasks
        `;
        const result = await db.query(query);
        return result.rows[0];
    }

    // ==========================================
    // PAGOS
    // ==========================================

    static async addPayment(taskId, paymentData) {
        const { amount, payment_date, received_by, notes } = paymentData;

        const query = `
            INSERT INTO task_payments (task_id, amount, payment_date, received_by, notes)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;

        const result = await db.query(query, [
            taskId,
            amount,
            payment_date || new Date(),
            received_by,
            notes || null
        ]);

        return result.rows[0];
    }

    static async getPayments(taskId) {
        const query = `
            SELECT 
                tp.*,
                u.username AS received_by_username
            FROM task_payments tp
            LEFT JOIN users u ON tp.received_by = u.id
            WHERE tp.task_id = $1
            ORDER BY tp.payment_date DESC
        `;
        const result = await db.query(query, [taskId]);
        return result.rows;
    }

    // ==========================================
    // COMENTARIOS
    // ==========================================

    static async addComment(taskId, userId, comment) {
        const query = `
            INSERT INTO task_comments (task_id, user_id, comment)
            VALUES ($1, $2, $3)
            RETURNING *
        `;
        const result = await db.query(query, [taskId, userId, comment]);
        return result.rows[0];
    }

    static async getComments(taskId) {
        const query = `
            SELECT 
                tc.*,
                u.username
            FROM task_comments tc
            LEFT JOIN users u ON tc.user_id = u.id
            WHERE tc.task_id = $1
            ORDER BY tc.created_at ASC
        `;
        const result = await db.query(query, [taskId]);
        return result.rows;
    }

    // ==========================================
    // SUBTAREAS
    // ==========================================

    static async addSubtask(taskId, subtaskData) {
        const { title, description, order_position } = subtaskData;

        const query = `
            INSERT INTO task_subtasks (task_id, title, description, order_position)
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `;

        const result = await db.query(query, [
            taskId,
            title,
            description || null,
            order_position || 0
        ]);

        return result.rows[0];
    }

    static async getSubtasks(taskId) {
        const query = `
            SELECT 
                ts.*,
                u.username AS completed_by_username
            FROM task_subtasks ts
            LEFT JOIN users u ON ts.completed_by = u.id
            WHERE ts.task_id = $1
            ORDER BY ts.order_position, ts.created_at
        `;
        const result = await db.query(query, [taskId]);
        return result.rows;
    }

    static async updateSubtask(subtaskId, data) {
        const { title, description, is_completed, completed_by } = data;

        const query = `
            UPDATE task_subtasks 
            SET title = COALESCE($1, title),
                description = COALESCE($2, description),
                is_completed = COALESCE($3, is_completed),
                completed_by = CASE WHEN $3 = TRUE THEN $4 ELSE completed_by END,
                completed_at = CASE WHEN $3 = TRUE THEN CURRENT_TIMESTAMP ELSE completed_at END
            WHERE id = $5
            RETURNING *
        `;

        const result = await db.query(query, [
            title,
            description,
            is_completed,
            completed_by,
            subtaskId
        ]);

        return result.rows[0];
    }

    static async deleteSubtask(subtaskId) {
        const query = 'DELETE FROM task_subtasks WHERE id = $1 RETURNING *';
        const result = await db.query(query, [subtaskId]);
        return result.rows[0];
    }
}

module.exports = TaskModel;