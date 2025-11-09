const SectionModel = require('../models/Section');

class SectionController {
    static async getAll(req, res) {
        try {
            const sections = await SectionModel.getAll();
            res.status(200).json({ success: true, data: sections });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async getById(req, res) {
        try {
            const section = await SectionModel.getById(req.params.id);
            if (!section) return res.status(404).json({ success: false, message: 'Sección no encontrada' });
            res.status(200).json({ success: true, data: section });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async create(req, res) {
        try {
            const section = await SectionModel.create({ ...req.body, created_by: req.user.id });
            res.status(201).json({ success: true, message: 'Sección creada', data: section });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async update(req, res) {
        try {
            const section = await SectionModel.update(req.params.id, req.body);
            res.status(200).json({ success: true, message: 'Sección actualizada', data: section });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async delete(req, res) {
        try {
            await SectionModel.delete(req.params.id);
            res.status(200).json({ success: true, message: 'Sección eliminada' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async reorder(req, res) {
        try {
            await SectionModel.reorder(req.body.sections);
            res.status(200).json({ success: true, message: 'Secciones reordenadas' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = SectionController;
