const db = require('../config/database');

class SectionModel {
    // Crear nueva sección
    static async create(sectionData) {
        const { name, description, color, order_position, created_by } = sectionData;

        const query = `
            INSERT INTO task_sections (name, description, color, order_position, created_by)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `;

        const result = await db.query(query, [
            name,
            description || null,
            color || '#3498db',
            order_position || 0,
            created_by
        ]);

        return result.rows[0];
    }

    // Obtener todas las secciones
    static async getAll() {
        const query = 'SELECT * FROM task_sections ORDER BY order_position, created_at';
        const result = await db.query(query);
        return result.rows;
    }

    // Obtener sección por ID
    static async getById(id) {
        const query = 'SELECT * FROM task_sections WHERE id = $1';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    // Actualizar sección
    static async update(id, sectionData) {
        const { name, description, color, order_position } = sectionData;

        const query = `
            UPDATE task_sections 
            SET name = COALESCE($1, name),
                description = COALESCE($2, description),
                color = COALESCE($3, color),
                order_position = COALESCE($4, order_position)
            WHERE id = $5
            RETURNING *
        `;

        const result = await db.query(query, [name, description, color, order_position, id]);
        return result.rows[0];
    }

    // Eliminar sección
    static async delete(id) {
        const query = 'DELETE FROM task_sections WHERE id = $1 RETURNING *';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    // Reordenar secciones
    static async reorder(sections) {
        const client = await db.pool.connect();
        try {
            await client.query('BEGIN');

            for (let i = 0; i < sections.length; i++) {
                await client.query(
                    'UPDATE task_sections SET order_position = $1 WHERE id = $2',
                    [i, sections[i].id]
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
}

module.exports = SectionModel;