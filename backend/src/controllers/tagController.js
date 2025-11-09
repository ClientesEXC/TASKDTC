const TagModel = require('../models/Tag');

class TagController {
    static async getAll(req, res) {
        try {
            const tags = await TagModel.getAll();
            res.status(200).json({ success: true, data: tags });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async create(req, res) {
        try {
            const tag = await TagModel.create({ ...req.body, created_by: req.user.id });
            res.status(201).json({ success: true, message: 'Etiqueta creada', data: tag });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async update(req, res) {
        try {
            const tag = await TagModel.update(req.params.id, req.body);
            res.status(200).json({ success: true, message: 'Etiqueta actualizada', data: tag });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async delete(req, res) {
        try {
            await TagModel.delete(req.params.id);
            res.status(200).json({ success: true, message: 'Etiqueta eliminada' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async getStats(req, res) {
        try {
            const stats = await TagModel.getStats();
            res.status(200).json({ success: true, data: stats });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = TagController;
