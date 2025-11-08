const AuthService = require('../services/authService');

class AuthController {
    // Login
    static async login(req, res) {
        try {
            const { username, password } = req.body;

            // Validación básica
            if (!username || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Usuario y contraseña son requeridos',
                });
            }

            const result = await AuthService.login(username, password);

            res.status(200).json({
                success: true,
                message: 'Login exitoso',
                data: result,
            });
        } catch (error) {
            res.status(401).json({
                success: false,
                message: error.message,
            });
        }
    }

    // Registro
    static async register(req, res) {
        try {
            const { username, email, password, role } = req.body;

            // Validación básica
            if (!username || !email || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Usuario, email y contraseña son requeridos',
                });
            }

            // Validar formato de email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                return res.status(400).json({
                    success: false,
                    message: 'Formato de email inválido',
                });
            }

            // Validar longitud de contraseña
            if (password.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: 'La contraseña debe tener al menos 6 caracteres',
                });
            }

            const result = await AuthService.register({
                username,
                email,
                password,
                role: role || 'USER',
            });

            res.status(201).json({
                success: true,
                message: 'Usuario registrado exitosamente',
                data: result,
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }

    // Verificar token
    static async verifyToken(req, res) {
        try {
            res.status(200).json({
                success: true,
                message: 'Token válido',
                data: {
                    user: req.user,
                },
            });
        } catch (error) {
            res.status(401).json({
                success: false,
                message: 'Token inválido',
            });
        }
    }

    // Logout (opcional, el frontend puede simplemente eliminar el token)
    static async logout(req, res) {
        res.status(200).json({
            success: true,
            message: 'Logout exitoso',
        });
    }
}

module.exports = AuthController;