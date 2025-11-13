const db = require('../config/database');

class CustomFieldModel {
    // Crear nuevo campo personalizado
    static async create(fieldData) {
        const {
            field_name,
            field_label,
            field_type,
            field_options,
            is_required,
            is_active,
            order_position,
            default_value,
            placeholder,
            help_text,
            created_by
        } = fieldData;

        const query = `
            INSERT INTO custom_fields (
                field_name, field_label, field_type, field_options,
                is_required, is_active, order_position, default_value,
                placeholder, help_text, created_by
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
            RETURNING *
        `;

        const result = await db.query(query, [
            field_name,
            field_label,
            field_type,
            field_options || null,
            is_required || false,
            is_active !== undefined ? is_active : true,
            order_position || 0,
            default_value || null,
            placeholder || null,
            help_text || null,
            created_by
        ]);

        return result.rows[0];
    }

    // Obtener todos los campos personalizados
    static async getAll(activeOnly = false) {
        let query = 'SELECT * FROM custom_fields';
        if (activeOnly) {
            query += ' WHERE is_active = true';
        }
        query += ' ORDER BY order_position, created_at';

        const result = await db.query(query);
        return result.rows;
    }

    // Obtener campo por ID
    static async getById(id) {
        const query = 'SELECT * FROM custom_fields WHERE id = $1';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    // Actualizar campo personalizado
    static async update(id, fieldData) {
        const {
            field_name,
            field_label,
            field_type,
            field_options,
            is_required,
            is_active,
            order_position,
            default_value,
            placeholder,
            help_text
        } = fieldData;

        const query = `
            UPDATE custom_fields
            SET
                field_name = COALESCE($1, field_name),
                field_label = COALESCE($2, field_label),
                field_type = COALESCE($3, field_type),
                field_options = COALESCE($4, field_options),
                is_required = COALESCE($5, is_required),
                is_active = COALESCE($6, is_active),
                order_position = COALESCE($7, order_position),
                default_value = COALESCE($8, default_value),
                placeholder = COALESCE($9, placeholder),
                help_text = COALESCE($10, help_text)
            WHERE id = $11
            RETURNING *
        `;

        const result = await db.query(query, [
            field_name,
            field_label,
            field_type,
            field_options,
            is_required,
            is_active,
            order_position,
            default_value,
            placeholder,
            help_text,
            id
        ]);

        return result.rows[0];
    }

    // Eliminar campo personalizado
    static async delete(id) {
        const query = 'DELETE FROM custom_fields WHERE id = $1 RETURNING *';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    // Reordenar campos
    static async reorder(fields) {
        const client = await db.pool.connect();
        try {
            await client.query('BEGIN');

            for (let i = 0; i < fields.length; i++) {
                await client.query(
                    'UPDATE custom_fields SET order_position = $1 WHERE id = $2',
                    [i, fields[i].id]
                );
            }

            await client.query('COMMIT');
            return true;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    // Obtener valores de campos personalizados para una tarea
    static async getTaskFieldValues(taskId) {
        const query = `
            SELECT
                cf.id as field_id,
                cf.field_name,
                cf.field_label,
                cf.field_type,
                cf.field_options,
                cf.is_required,
                tcfv.field_value,
                tcfv.id as value_id
            FROM custom_fields cf
            LEFT JOIN task_custom_field_values tcfv
                ON cf.id = tcfv.field_id AND tcfv.task_id = $1
            WHERE cf.is_active = true
            ORDER BY cf.order_position
        `;

        const result = await db.query(query, [taskId]);
        return result.rows;
    }

    // Guardar valor de campo personalizado para una tarea
    static async saveTaskFieldValue(taskId, fieldId, fieldValue) {
        const query = `
            INSERT INTO task_custom_field_values (task_id, field_id, field_value)
            VALUES ($1, $2, $3)
            ON CONFLICT (task_id, field_id)
            DO UPDATE SET field_value = $3, updated_at = CURRENT_TIMESTAMP
            RETURNING *
        `;

        const result = await db.query(query, [taskId, fieldId, fieldValue]);
        return result.rows[0];
    }

    // Eliminar valor de campo personalizado
    static async deleteTaskFieldValue(taskId, fieldId) {
        const query = `
            DELETE FROM task_custom_field_values
            WHERE task_id = $1 AND field_id = $2
            RETURNING *
        `;

        const result = await db.query(query, [taskId, fieldId]);
        return result.rows[0];
    }
}

module.exports = CustomFieldModel;
