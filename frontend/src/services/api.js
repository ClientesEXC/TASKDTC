import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000';

// Crear instancia de axios con configuración base
const api = axios.create({
    baseURL: `${API_URL}/api`,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor para agregar el token a todas las peticiones
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expirado o inválido
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// ==========================================
// AUTENTICACIÓN
// ==========================================

export const authService = {
    // Login
    login: async (username, password) => {
        const response = await api.post('/auth/login', { username, password });
        if (response.data.success) {
            localStorage.setItem('token', response.data.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.data.user));
        }
        return response.data;
    },

    // Registro
    register: async (username, email, password, role = 'USER') => {
        const response = await api.post('/auth/register', { username, email, password, role });
        if (response.data.success) {
            localStorage.setItem('token', response.data.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.data.user));
        }
        return response.data;
    },

    // Logout
    logout: async () => {
        try {
            await api.post('/auth/logout');
        } catch (error) {
            console.error('Error al hacer logout:', error);
        } finally {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }
    },

    // Verificar token
    verifyToken: async () => {
        const response = await api.get('/auth/verify');
        return response.data;
    },

    // Obtener usuario actual
    getCurrentUser: () => {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    // Verificar si está autenticado
    isAuthenticated: () => {
        return !!localStorage.getItem('token');
    },

    // Verificar si es admin
    isAdmin: () => {
        const user = authService.getCurrentUser();
        return user?.role === 'ADMIN';
    },
};

// ==========================================
// USUARIOS
// ==========================================

export const userService = {
    // Obtener todos los usuarios
    getAll: async () => {
        const response = await api.get('/users');
        return response.data;
    },

    // Obtener usuario por ID
    getById: async (id) => {
        const response = await api.get(`/users/${id}`);
        return response.data;
    },

    // Crear usuario
    create: async (userData) => {
        const response = await api.post('/users', userData);
        return response.data;
    },

    // Actualizar usuario
    update: async (id, userData) => {
        const response = await api.put(`/users/${id}`, userData);
        return response.data;
    },

    // Eliminar usuario
    delete: async (id) => {
        const response = await api.delete(`/users/${id}`);
        return response.data;
    },

    // Obtener perfil
    getProfile: async () => {
        const response = await api.get('/users/profile');
        return response.data;
    },

    // Obtener estadísticas
    getStatistics: async () => {
        const response = await api.get('/users/statistics');
        return response.data;
    },
};

export default api;