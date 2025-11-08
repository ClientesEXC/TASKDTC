const jwt = require('jsonwebtoken');
const UserModel = require('../models/User');

class AuthService {
    // Generar token JWT
    static generateToken(user) {
        const payload = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role_name,
        };

        const secret = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
        const options = {
            expiresIn: '24h', // Token válido por 24 horas
        };

        return jwt.sign(payload, secret, options);
    }

    // Verificar token JWT
    static verifyToken(token) {
        try {
            const secret = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
            return jwt.verify(token, secret);
        } catch (error) {
            throw new Error('Token inválido o expirado');
        }
    }

    // Login de usuario
    static async login(username, password) {
        // Buscar usuario
        const user = await UserModel.getByUsername(username);

        if (!user) {
            throw new Error('Credenciales inválidas');
        }

        // Verificar si está activo
        if (!user.is_active) {
            throw new Error('Usuario inactivo');
        }

        // Verificar contraseña
        const isPasswordValid = await UserModel.verifyPassword(password, user.password_hash);

        if (!isPasswordValid) {
            throw new Error('Credenciales inválidas');
        }

        // Actualizar último login
        await UserModel.updateLastLogin(user.id);

        // Generar token
        const token = this.generateToken(user);

        return {
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role_name,
            },
        };
    }

    // Registrar nuevo usuario
    static async register(userData) {
        const { username, email, password, role = 'USER' } = userData;

        // Verificar si el usuario ya existe
        const exists = await UserModel.exists(username, email);

        if (exists) {
            throw new Error('El usuario o email ya están registrados');
        }

        // Crear usuario
        const newUser = await UserModel.create({
            username,
            email,
            password,
            role,
        });

        // Obtener usuario completo con rol
        const user = await UserModel.getByUsername(username);

        // Generar token
        const token = this.generateToken(user);

        return {
            token,
            user: {
                id: newUser.id,
                username: newUser.username,
                email: newUser.email,
                role: user.role_name,
            },
        };
    }

    // Verificar si el usuario es administrador
    static isAdmin(role) {
        return role === 'ADMIN';
    }
}

module.exports = AuthService;