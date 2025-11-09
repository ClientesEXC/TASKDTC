const TaskModel = require('../models/Task');
const NotificationModel = require('../models/Notification');

class TaskController {
    // Obtener todas las tareas
    static async getAll(req, res) {
        try {
            const filters = {
                section_id: req.query.section_id,
                tag_id: req.query.tag_id,
                search: req.query.search,
                urgency_status: req.query.urgency_status
            };

            const tasks = await TaskModel.getAll(filters);

            res.status(200).json({
                success: true,
                data: tasks
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener tareas',
                error: error.message
            });
        }
    }

    // Obtener tarea por ID
    static async getById(req, res) {
        try {
            const { id } = req.params;
            const task = await TaskModel.getById(id);

            if (!task) {
                return res.status(404).json({
                    success: false,
                    message: 'Tarea no encontrada'
                });
            }

            // Obtener datos relacionados
            const [payments, comments, subtasks] = await Promise.all([
                TaskModel.getPayments(id),
                TaskModel.getComments(id),
                TaskModel.getSubtasks(id)
            ]);

            res.status(200).json({
                success: true,
                data: {
                    ...task,
                    payments,
                    comments,
                    subtasks
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener tarea',
                error: error.message
            });
        }
    }

    // Crear nueva tarea
    static async create(req, res) {
        try {
            const taskData = {
                ...req.body,
                created_by: req.user.id
            };

            const task = await TaskModel.create(taskData);

            // Crear notificación para todos los usuarios
            await NotificationModel.createForAllUsers({
                task_id: task.id,
                type: 'task_created',
                title: 'Nueva tarea creada',
                message: `${req.user.username} ha creado la tarea: ${task.job_name}`,
                created_by: req.user.id
            });

            res.status(201).json({
                success: true,
                message: 'Tarea creada exitosamente',
                data: task
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al crear tarea',
                error: error.message
            });
        }
    }

    // Actualizar tarea
    static async update(req, res) {
        try {
            const { id } = req.params;
            const task = await TaskModel.update(id, req.body);

            if (!task) {
                return res.status(404).json({
                    success: false,
                    message: 'Tarea no encontrada'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Tarea actualizada exitosamente',
                data: task
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al actualizar tarea',
                error: error.message
            });
        }
    }

    // Mover tarea a otra sección
    static async moveToSection(req, res) {
        try {
            const { id } = req.params;
            const { section_id } = req.body;

            const task = await TaskModel.moveToSection(id, section_id);

            res.status(200).json({
                success: true,
                message: 'Tarea movida exitosamente',
                data: task
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al mover tarea',
                error: error.message
            });
        }
    }

    // Completar tarea
    static async complete(req, res) {
        try {
            const { id } = req.params;
            const task = await TaskModel.complete(id);

            // Crear notificación
            await NotificationModel.createForAllUsers({
                task_id: task.id,
                type: 'task_completed',
                title: 'Tarea completada',
                message: `La tarea "${task.job_name}" ha sido completada`,
                created_by: req.user.id
            });

            res.status(200).json({
                success: true,
                message: 'Tarea completada exitosamente',
                data: task
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al completar tarea',
                error: error.message
            });
        }
    }

    // Archivar tarea
    static async archive(req, res) {
        try {
            const { id } = req.params;
            const task = await TaskModel.archive(id);

            res.status(200).json({
                success: true,
                message: 'Tarea archivada exitosamente',
                data: task
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al archivar tarea',
                error: error.message
            });
        }
    }

    // Eliminar tarea
    static async delete(req, res) {
        try {
            const { id } = req.params;
            const task = await TaskModel.delete(id);

            res.status(200).json({
                success: true,
                message: 'Tarea eliminada exitosamente',
                data: task
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al eliminar tarea',
                error: error.message
            });
        }
    }

    // Obtener tareas archivadas
    static async getArchived(req, res) {
        try {
            const tasks = await TaskModel.getArchived();

            res.status(200).json({
                success: true,
                data: tasks
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener tareas archivadas',
                error: error.message
            });
        }
    }

    // Obtener tareas para calendario
    static async getForCalendar(req, res) {
        try {
            const { start_date, end_date } = req.query;

            if (!start_date || !end_date) {
                return res.status(400).json({
                    success: false,
                    message: 'Se requieren start_date y end_date'
                });
            }

            const tasks = await TaskModel.getForCalendar(start_date, end_date);

            res.status(200).json({
                success: true,
                data: tasks
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener tareas para calendario',
                error: error.message
            });
        }
    }

    // Obtener resumen
    static async getSummary(req, res) {
        try {
            const summary = await TaskModel.getSummary();

            res.status(200).json({
                success: true,
                data: summary
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener resumen',
                error: error.message
            });
        }
    }

    // ==========================================
    // PAGOS
    // ==========================================

    static async addPayment(req, res) {
        try {
            const { id } = req.params;
            const paymentData = {
                ...req.body,
                received_by: req.user.id
            };

            const payment = await TaskModel.addPayment(id, paymentData);

            res.status(201).json({
                success: true,
                message: 'Pago registrado exitosamente',
                data: payment
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al registrar pago',
                error: error.message
            });
        }
    }

    static async getPayments(req, res) {
        try {
            const { id } = req.params;
            const payments = await TaskModel.getPayments(id);

            res.status(200).json({
                success: true,
                data: payments
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener pagos',
                error: error.message
            });
        }
    }

    // ==========================================
    // COMENTARIOS
    // ==========================================

    static async addComment(req, res) {
        try {
            const { id } = req.params;
            const { comment } = req.body;

            const newComment = await TaskModel.addComment(id, req.user.id, comment);

            res.status(201).json({
                success: true,
                message: 'Comentario agregado exitosamente',
                data: newComment
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al agregar comentario',
                error: error.message
            });
        }
    }

    static async getComments(req, res) {
        try {
            const { id } = req.params;
            const comments = await TaskModel.getComments(id);

            res.status(200).json({
                success: true,
                data: comments
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener comentarios',
                error: error.message
            });
        }
    }

    // ==========================================
    // SUBTAREAS
    // ==========================================

    static async addSubtask(req, res) {
        try {
            const { id } = req.params;
            const subtask = await TaskModel.addSubtask(id, req.body);

            res.status(201).json({
                success: true,
                message: 'Subtarea creada exitosamente',
                data: subtask
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al crear subtarea',
                error: error.message
            });
        }
    }

    static async getSubtasks(req, res) {
        try {
            const { id } = req.params;
            const subtasks = await TaskModel.getSubtasks(id);

            res.status(200).json({
                success: true,
                data: subtasks
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener subtareas',
                error: error.message
            });
        }
    }

    static async updateSubtask(req, res) {
        try {
            const { subtask_id } = req.params;
            const data = {
                ...req.body,
                completed_by: req.body.is_completed ? req.user.id : null
            };

            const subtask = await TaskModel.updateSubtask(subtask_id, data);

            res.status(200).json({
                success: true,
                message: 'Subtarea actualizada exitosamente',
                data: subtask
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al actualizar subtarea',
                error: error.message
            });
        }
    }

    static async deleteSubtask(req, res) {
        try {
            const { subtask_id } = req.params;
            const subtask = await TaskModel.deleteSubtask(subtask_id);

            res.status(200).json({
                success: true,
                message: 'Subtarea eliminada exitosamente',
                data: subtask
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al eliminar subtarea',
                error: error.message
            });
        }
    }
}

module.exports = TaskController;