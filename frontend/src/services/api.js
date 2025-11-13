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

// ==========================================
// TASK
// ==========================================


export const taskService = {
    getAll: (filters) => api.get('/tasks', { params: filters }),
    getById: (id) => api.get(`/tasks/${id}`),
    create: (data) => api.post('/tasks', data),
    update: (id, data) => api.put(`/tasks/${id}`, data),
    move: (id, sectionId) => api.patch(`/tasks/${id}/move`, { section_id: sectionId }),
    complete: (id) => api.patch(`/tasks/${id}/complete`),
    archive: (id) => api.patch(`/tasks/${id}/archive`),
    delete: (id) => api.delete(`/tasks/${id}`),
    getSummary: () => api.get('/tasks/summary'),
    getArchived: () => api.get('/tasks/archived'),
    getCalendar: (startDate, endDate) => api.get('/tasks/calendar', { params: { start_date: startDate, end_date: endDate } }),

    // Pagos
    getPayments: (taskId) => api.get(`/tasks/${taskId}/payments`),
    addPayment: (taskId, data) => api.post(`/tasks/${taskId}/payments`, data),

    // Comentarios
    getComments: (taskId) => api.get(`/tasks/${taskId}/comments`),
    addComment: (taskId, comment) => api.post(`/tasks/${taskId}/comments`, { comment }),

    // Subtareas
    getSubtasks: (taskId) => api.get(`/tasks/${taskId}/subtasks`),
    addSubtask: (taskId, data) => api.post(`/tasks/${taskId}/subtasks`, data),
    updateSubtask: (subtaskId, data) => api.put(`/tasks/subtasks/${subtaskId}`, data),
    deleteSubtask: (subtaskId) => api.delete(`/tasks/subtasks/${subtaskId}`),
};

export const sectionService = {
    getAll: () => api.get('/sections'),
    create: (data) => api.post('/sections', data),
    update: (id, data) => api.put(`/sections/${id}`, data),
    delete: (id) => api.delete(`/sections/${id}`),
    reorder: (sections) => api.post('/sections/reorder', { sections }),
};

export const tagService = {
    getAll: () => api.get('/tags'),
    create: (data) => api.post('/tags', data),
    update: (id, data) => api.put(`/tags/${id}`, data),
    delete: (id) => api.delete(`/tags/${id}`),
    getStats: () => api.get('/tags/stats'),
};

export const notificationService = {
    getMy: () => api.get('/notifications'),
    getUnread: () => api.get('/notifications/unread'),
    markAsRead: (id) => api.patch(`/notifications/${id}/read`),
    markAllAsRead: () => api.patch('/notifications/read-all'),
};

export const dashboardService = {
    getSummary: () => api.get('/dashboard/summary'),
    getBySection: () => api.get('/dashboard/sections'),
    getUrgent: () => api.get('/dashboard/urgent'),
    getStatsByPeriod: (period, startDate, endDate) => api.get('/dashboard/stats', { params: { period, start_date: startDate, end_date: endDate } }),
    getRevenue: (startDate, endDate) => api.get('/dashboard/revenue', { params: { start_date: startDate, end_date: endDate } }),
    getTagStats: () => api.get('/dashboard/tags'),
    getTopClients: (limit) => api.get('/dashboard/clients', { params: { limit } }),
    getUserPerformance: (startDate, endDate) => api.get('/dashboard/performance', { params: { start_date: startDate, end_date: endDate } }),
    getActivityLog: (limit, userId) => api.get('/dashboard/activity', { params: { limit, user_id: userId } }),
};

export const customFieldService = {
    getAll: (activeOnly = false) => api.get('/custom-fields', { params: { active: activeOnly } }),
    getById: (id) => api.get(`/custom-fields/${id}`),
    create: (data) => api.post('/custom-fields', data),
    update: (id, data) => api.put(`/custom-fields/${id}`, data),
    delete: (id) => api.delete(`/custom-fields/${id}`),
    reorder: (fields) => api.post('/custom-fields/reorder', { fields }),
    getTaskFieldValues: (taskId) => api.get(`/custom-fields/task/${taskId}/values`),
    saveTaskFieldValue: (taskId, fieldId, fieldValue) => api.put(`/custom-fields/task/${taskId}/field/${fieldId}`, { fieldValue }),
    deleteTaskFieldValue: (taskId, fieldId) => api.delete(`/custom-fields/task/${taskId}/field/${fieldId}`),
};


export default api;