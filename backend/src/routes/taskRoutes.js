const express = require('express');
const router = express.Router();
const TaskController = require('../controllers/taskController');
const { authenticateToken } = require('../middlewares/authMiddleware');

// ==========================================
// RUTAS DE TAREAS
// ==========================================

// Obtener todas las tareas (con filtros)
router.get('/', authenticateToken, TaskController.getAll);

// Obtener resumen de tareas
router.get('/summary', authenticateToken, TaskController.getSummary);

// Obtener tareas archivadas
router.get('/archived', authenticateToken, TaskController.getArchived);

// Obtener tareas para calendario
router.get('/calendar', authenticateToken, TaskController.getForCalendar);

// Obtener tarea por ID
router.get('/:id', authenticateToken, TaskController.getById);

// Crear nueva tarea
router.post('/', authenticateToken, TaskController.create);

// Actualizar tarea
router.put('/:id', authenticateToken, TaskController.update);

// Mover tarea a otra sección (drag & drop)
router.patch('/:id/move', authenticateToken, TaskController.moveToSection);

// Completar tarea
router.patch('/:id/complete', authenticateToken, TaskController.complete);

// Archivar tarea
router.patch('/:id/archive', authenticateToken, TaskController.archive);

// Eliminar tarea
router.delete('/:id', authenticateToken, TaskController.delete);

// ==========================================
// RUTAS DE PAGOS
// ==========================================

// Obtener pagos de una tarea
router.get('/:id/payments', authenticateToken, TaskController.getPayments);

// Agregar pago a una tarea
router.post('/:id/payments', authenticateToken, TaskController.addPayment);

// ==========================================
// RUTAS DE COMENTARIOS
// ==========================================

// Obtener comentarios de una tarea
router.get('/:id/comments', authenticateToken, TaskController.getComments);

// Agregar comentario a una tarea
router.post('/:id/comments', authenticateToken, TaskController.addComment);

// ==========================================
// RUTAS DE SUBTAREAS
// ==========================================

// Obtener subtareas de una tarea
router.get('/:id/subtasks', authenticateToken, TaskController.getSubtasks);

// Agregar subtarea a una tarea
router.post('/:id/subtasks', authenticateToken, TaskController.addSubtask);

// Actualizar subtarea
router.put('/subtasks/:subtask_id', authenticateToken, TaskController.updateSubtask);

// Eliminar subtarea
router.delete('/subtasks/:subtask_id', authenticateToken, TaskController.deleteSubtask);

module.exports = router;