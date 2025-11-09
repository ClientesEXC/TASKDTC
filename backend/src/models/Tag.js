const db = require('../config/database');

class TagModel {
    // Crear nueva etiqueta
    static async create(tagData) {
        const { name, color, description, created_by } = tagData;

        const query = `
            INSERT INTO task_tags (name, color, description, created_by)
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `;

        const result = await db.query(query, [
            name,
            color || '#3498db',
            description || null,
            created_by
        ]);

        return result.rows[0];
    }

    // Obtener todas las etiquetas
    static async getAll() {
        const query = 'SELECT * FROM task_tags ORDER BY name';
        const result = await db.query(query);
        return result.rows;
    }

    // Obtener etiqueta por ID
    static async getById(id) {
        const query = 'SELECT * FROM task_tags WHERE id = $1';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    // Actualizar etiqueta
    static async update(id, tagData) {
        const { name, color, description } = tagData;

        const query = `
            UPDATE task_tags 
            SET name = COALESCE($1, name),
                color = COALESCE($2, color),
                description = COALESCE($3, description)
            WHERE id = $4
            RETURNING *
        `;

        const result = await db.query(query, [name, color, description, id]);
        return result.rows[0];
    }

    // Eliminar etiqueta
    static async delete(id) {
        const query = 'DELETE FROM task_tags WHERE id = $1 RETURNING *';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    // Obtener estadísticas de etiquetas
    static async getStats() {
        const query = 'SELECT * FROM vw_stats_by_tag';
        const result = await db.query(query);
        return result.rows;
    }
}

module.exports = TagModel;