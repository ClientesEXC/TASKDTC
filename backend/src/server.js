require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const db = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
// Rutas del sistema de gestión de tareas
const taskRoutes = require('./routes/taskRoutes');
const sectionRoutes = require('./routes/sectionRoutes');
const tagRoutes = require('./routes/tagRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const customFieldRoutes = require('./routes/customFieldRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// MIDDLEWARES DE SEGURIDAD
// ==========================================

// Helmet - Seguridad HTTP headers
app.use(helmet());

// CORS - Permitir peticiones desde el frontend
app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
}));

// Rate limiting - Limitar peticiones por IP
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // Máximo 100 peticiones por ventana
    message: 'Demasiadas peticiones desde esta IP, intenta más tarde',
});
app.use('/api/', limiter);

// Rate limiting específico para login/register
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5, // Máximo 5 intentos de login en 15 minutos
    message: 'Demasiados intentos de inicio de sesión, intenta más tarde',
});

// ==========================================
// MIDDLEWARES GENERALES
// ==========================================

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger
if (process.env.NODE_ENV !== 'production') {
    app.use(morgan('dev'));
} else {
    app.use(morgan('combined'));
}

// ==========================================
// RUTAS
// ==========================================

// Ruta de salud
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'API funcionando correctamente',
        timestamp: new Date().toISOString(),
    });
});

// Rutas de autenticación (con rate limiting)
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth', authRoutes);

// Rutas de usuarios
app.use('/api/users', userRoutes);


// Rutas de tareas
app.use('/api/tasks', taskRoutes);
// Rutas de secciones (estados de tareas)
app.use('/api/sections', sectionRoutes);
// Rutas de etiquetas
app.use('/api/tags', tagRoutes);
// Rutas de notificaciones
app.use('/api/notifications', notificationRoutes);
// Rutas de dashboard y estadísticas
app.use('/api/dashboard', dashboardRoutes);
// Rutas de campos personalizados
app.use('/api/custom-fields', customFieldRoutes);

// Ruta 404
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        message: 'Ruta no encontrada',
    });
});
// ==========================================
// MANEJO DE ERRORES GLOBAL
// ==========================================

app.use((err, req, res, next) => {
    console.error('Error:', err);

    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Error interno del servidor',
        ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
    });
});

// ==========================================
// INICIAR SERVIDOR
// ==========================================

const startServer = async () => {
    try {
        // Verificar conexión a la base de datos
        const dbConnected = await db.testConnection();

        if (!dbConnected) {
            console.error('❌ No se pudo conectar a la base de datos');
            process.exit(1);
        }

        // Iniciar servidor
        app.listen(PORT, () => {
            console.log('='.repeat(50));
            console.log('🚀 SERVIDOR INICIADO CORRECTAMENTE');
            console.log('='.repeat(50));
            console.log(`📡 Puerto: ${PORT}`);
            console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
            console.log(`🔗 URL: http://localhost:${PORT}`);
            console.log(`💚 Health Check: http://localhost:${PORT}/health`);
            console.log('='.repeat(50));
        });
    } catch (error) {
        console.error('❌ Error al iniciar el servidor:', error);
        process.exit(1);
    }
};

// Manejar señales de terminación
process.on('SIGTERM', () => {
    console.log('👋 SIGTERM recibido. Cerrando servidor...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('👋 SIGINT recibido. Cerrando servidor...');
    process.exit(0);
});

// Iniciar
startServer();

module.exports = app;