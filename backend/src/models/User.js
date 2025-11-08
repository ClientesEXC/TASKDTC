const db = require('../config/database');
const bcrypt = require('bcrypt');

class UserModel {
    // Crear nuevo usuario
    static async create(userData) {
        const { username, email, password, role } = userData;

        // Hash de la contraseña
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Obtener role_id
        const roleQuery = 'SELECT id FROM roles WHERE name = $1';
        const roleResult = await db.query(roleQuery, [role.toUpperCase()]);

        if (roleResult.rows.length === 0) {
            throw new Error('Rol no válido');
        }

        const roleId = roleResult.rows[0].id;

        // Insertar usuario
        const query = `
            INSERT INTO users (username, email, password_hash, role_id)
            VALUES ($1, $2, $3, $4)
            RETURNING id, username, email, role_id, is_active, created_at
        `;

        const result = await db.query(query, [username, email, passwordHash, roleId]);
        return result.rows[0];
    }

    // Obtener todos los usuarios (usando vista)
    static async getAll() {
        const query = 'SELECT * FROM vw_users_detail';
        const result = await db.query(query);
        return result.rows;
    }

    // Obtener usuario por ID
    static async getById(id) {
        const query = 'SELECT * FROM vw_users_detail WHERE id = $1';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    // Obtener usuario por username
    static async getByUsername(username) {
        const query = `
            SELECT u.*, r.name as role_name 
            FROM users u
            INNER JOIN roles r ON u.role_id = r.id
            WHERE u.username = $1
        `;
        const result = await db.query(query, [username]);
        return result.rows[0];
    }

    // Obtener usuario por email
    static async getByEmail(email) {
        const query = `
            SELECT u.*, r.name as role_name 
            FROM users u
            INNER JOIN roles r ON u.role_id = r.id
            WHERE u.email = $1
        `;
        const result = await db.query(query, [email]);
        return result.rows[0];
    }

    // Actualizar usuario
    static async update(id, userData) {
        const { username, email, password, role } = userData;

        let query = 'UPDATE users SET ';
        const values = [];
        let valueIndex = 1;

        if (username) {
            query += `username = $${valueIndex}, `;
            values.push(username);
            valueIndex++;
        }

        if (email) {
            query += `email = $${valueIndex}, `;
            values.push(email);
            valueIndex++;
        }

        if (password) {
            const passwordHash = await bcrypt.hash(password, 10);
            query += `password_hash = $${valueIndex}, `;
            values.push(passwordHash);
            valueIndex++;
        }

        if (role) {
            const roleQuery = 'SELECT id FROM roles WHERE name = $1';
            const roleResult = await db.query(roleQuery, [role.toUpperCase()]);

            if (roleResult.rows.length > 0) {
                query += `role_id = $${valueIndex}, `;
                values.push(roleResult.rows[0].id);
                valueIndex++;
            }
        }

        // Eliminar la última coma y espacio
        query = query.slice(0, -2);

        query += ` WHERE id = $${valueIndex} RETURNING *`;
        values.push(id);

        const result = await db.query(query, values);
        return result.rows[0];
    }

    // Eliminar usuario
    static async delete(id) {
        const query = 'DELETE FROM users WHERE id = $1 RETURNING *';
        const result = await db.query(query, [id]);
        return result.rows[0];
    }

    // Verificar contraseña
    static async verifyPassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }

    // Actualizar último login
    static async updateLastLogin(id) {
        const query = 'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1';
        await db.query(query, [id]);
    }

    // Verificar si el usuario existe
    static async exists(username, email) {
        const query = 'SELECT id FROM users WHERE username = $1 OR email = $2';
        const result = await db.query(query, [username, email]);
        return result.rows.length > 0;
    }

    // Obtener estadísticas
    static async getStatistics() {
        const query = 'SELECT * FROM vw_user_statistics';
        const result = await db.query(query);
        return result.rows;
    }
}

module.exports = UserModel;