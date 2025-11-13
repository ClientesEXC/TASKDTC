const CustomFieldModel = require('../models/CustomField');

class CustomFieldController {
    // Obtener todos los campos personalizados
    static async getAll(req, res) {
        try {
            const activeOnly = req.query.active === 'true';
            const fields = await CustomFieldModel.getAll(activeOnly);
            res.status(200).json({ success: true, data: fields });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Obtener campo por ID
    static async getById(req, res) {
        try {
            const field = await CustomFieldModel.getById(req.params.id);
            if (!field) {
                return res.status(404).json({ success: false, message: 'Campo no encontrado' });
            }
            res.status(200).json({ success: true, data: field });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Crear nuevo campo personalizado (solo ADMIN)
    static async create(req, res) {
        try {
            const field = await CustomFieldModel.create({
                ...req.body,
                created_by: req.user.id
            });
            res.status(201).json({
                success: true,
                message: 'Campo personalizado creado',
                data: field
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Actualizar campo personalizado (solo ADMIN)
    static async update(req, res) {
        try {
            const field = await CustomFieldModel.update(req.params.id, req.body);
            if (!field) {
                return res.status(404).json({ success: false, message: 'Campo no encontrado' });
            }
            res.status(200).json({
                success: true,
                message: 'Campo actualizado',
                data: field
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Eliminar campo personalizado (solo ADMIN)
    static async delete(req, res) {
        try {
            const field = await CustomFieldModel.delete(req.params.id);
            if (!field) {
                return res.status(404).json({ success: false, message: 'Campo no encontrado' });
            }
            res.status(200).json({ success: true, message: 'Campo eliminado' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Reordenar campos (solo ADMIN)
    static async reorder(req, res) {
        try {
            await CustomFieldModel.reorder(req.body.fields);
            res.status(200).json({ success: true, message: 'Campos reordenados' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Obtener valores de campos personalizados de una tarea
    static async getTaskFieldValues(req, res) {
        try {
            const values = await CustomFieldModel.getTaskFieldValues(req.params.taskId);
            res.status(200).json({ success: true, data: values });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Guardar valor de campo personalizado para una tarea
    static async saveTaskFieldValue(req, res) {
        try {
            const { taskId, fieldId } = req.params;
            const { fieldValue } = req.body;

            const value = await CustomFieldModel.saveTaskFieldValue(
                taskId,
                fieldId,
                fieldValue
            );

            res.status(200).json({
                success: true,
                message: 'Valor guardado',
                data: value
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // Eliminar valor de campo personalizado
    static async deleteTaskFieldValue(req, res) {
        try {
            const { taskId, fieldId } = req.params;
            await CustomFieldModel.deleteTaskFieldValue(taskId, fieldId);
            res.status(200).json({ success: true, message: 'Valor eliminado' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = CustomFieldController;
