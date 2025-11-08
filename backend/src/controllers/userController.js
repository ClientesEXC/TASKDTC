const UserModel = require('../models/User');

class UserController {
    // Obtener todos los usuarios (solo admin)
    static async getAll(req, res) {
        try {
            const users = await UserModel.getAll();

            res.status(200).json({
                success: true,
                message: 'Usuarios obtenidos exitosamente',
                data: users,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener usuarios',
                error: error.message,
            });
        }
    }

    // Obtener usuario por ID
    static async getById(req, res) {
        try {
            const { id } = req.params;
            const user = await UserModel.getById(id);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado',
                });
            }

            res.status(200).json({
                success: true,
                message: 'Usuario obtenido exitosamente',
                data: user,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener usuario',
                error: error.message,
            });
        }
    }

    // Crear usuario (solo admin)
    static async create(req, res) {
        try {
            const { username, email, password, role } = req.body;

            // Validación
            if (!username || !email || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Usuario, email y contraseña son requeridos',
                });
            }

            // Verificar si existe
            const exists = await UserModel.exists(username, email);
            if (exists) {
                return res.status(400).json({
                    success: false,
                    message: 'El usuario o email ya están registrados',
                });
            }

            const newUser = await UserModel.create({
                username,
                email,
                password,
                role: role || 'USER',
            });

            res.status(201).json({
                success: true,
                message: 'Usuario creado exitosamente',
                data: newUser,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al crear usuario',
                error: error.message,
            });
        }
    }

    // Actualizar usuario
    static async update(req, res) {
        try {
            const { id } = req.params;
            const { username, email, password, role } = req.body;

            // Verificar que el usuario existe
            const userExists = await UserModel.getById(id);
            if (!userExists) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado',
                });
            }

            // Solo admin puede cambiar roles o actualizar otros usuarios
            if (req.user.role !== 'ADMIN' && req.user.id !== id) {
                return res.status(403).json({
                    success: false,
                    message: 'No tienes permisos para actualizar este usuario',
                });
            }

            // Si no es admin, no puede cambiar el rol
            if (req.user.role !== 'ADMIN' && role) {
                return res.status(403).json({
                    success: false,
                    message: 'No tienes permisos para cambiar roles',
                });
            }

            const updatedUser = await UserModel.update(id, {
                username,
                email,
                password,
                role,
            });

            res.status(200).json({
                success: true,
                message: 'Usuario actualizado exitosamente',
                data: updatedUser,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al actualizar usuario',
                error: error.message,
            });
        }
    }

    // Eliminar usuario (solo admin)
    static async delete(req, res) {
        try {
            const { id } = req.params;

            // Verificar que el usuario existe
            const userExists = await UserModel.getById(id);
            if (!userExists) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado',
                });
            }

            // No permitir que el admin se elimine a sí mismo
            if (req.user.id === id) {
                return res.status(400).json({
                    success: false,
                    message: 'No puedes eliminar tu propia cuenta',
                });
            }

            const deletedUser = await UserModel.delete(id);

            res.status(200).json({
                success: true,
                message: 'Usuario eliminado exitosamente',
                data: deletedUser,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al eliminar usuario',
                error: error.message,
            });
        }
    }

    // Obtener estadísticas (solo admin)
    static async getStatistics(req, res) {
        try {
            const stats = await UserModel.getStatistics();

            res.status(200).json({
                success: true,
                message: 'Estadísticas obtenidas exitosamente',
                data: stats,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener estadísticas',
                error: error.message,
            });
        }
    }

    // Obtener perfil del usuario actual
    static async getProfile(req, res) {
        try {
            const user = await UserModel.getById(req.user.id);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado',
                });
            }

            res.status(200).json({
                success: true,
                message: 'Perfil obtenido exitosamente',
                data: user,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener perfil',
                error: error.message,
            });
        }
    }
}

module.exports = UserController;