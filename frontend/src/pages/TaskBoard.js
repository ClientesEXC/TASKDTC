import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { taskService, sectionService, tagService, customFieldService } from '../services/api';
import '../styles/TaskBoard.css';

function TaskBoard() {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();

    // Estado
    const [sections, setSections] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [tags, setTags] = useState([]);
    const [customFields, setCustomFields] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Modal
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [taskFormData, setTaskFormData] = useState({});
    const [customFieldValues, setCustomFieldValues] = useState({});

    // Drag and Drop
    const [draggedTask, setDraggedTask] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            setError('');

            const [sectionsRes, tasksRes, tagsRes, fieldsRes] = await Promise.all([
                sectionService.getAll(),
                taskService.getAll(),
                tagService.getAll(),
                customFieldService.getAll(true) // Solo campos activos
            ]);

            setSections(sectionsRes.data || []);
            setTasks(tasksRes.data.tasks || []);
            setTags(tagsRes.data || []);
            setCustomFields(fieldsRes.data || []);
        } catch (err) {
            setError('Error al cargar datos: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const handleHome = () => {
        navigate('/dashboard');
    };

    const handleAdminPanel = () => {
        navigate('/admin');
    };

    // Abrir modal para crear tarea
    const handleCreateTask = (sectionId) => {
        setEditingTask(null);
        setTaskFormData({
            client_name: '',
            job_name: '',
            phone: '',
            job_cost: '',
            delivery_date: '',
            section_id: sectionId,
            tag_id: '',
            assigned_to: user.id
        });
        setCustomFieldValues({});
        setShowTaskModal(true);
    };

    // Abrir modal para editar tarea
    const handleEditTask = async (task) => {
        setEditingTask(task);
        setTaskFormData({
            client_name: task.client_name,
            job_name: task.job_name,
            phone: task.phone || '',
            job_cost: task.job_cost,
            delivery_date: task.delivery_date ? task.delivery_date.split('T')[0] : '',
            section_id: task.section_id,
            tag_id: task.tag_id || '',
            assigned_to: task.assigned_to || user.id
        });

        // Cargar valores de campos personalizados si existen
        if (customFields.length > 0) {
            try {
                const valuesRes = await customFieldService.getTaskFieldValues(task.id);
                const values = {};
                valuesRes.data.forEach(field => {
                    if (field.field_value) {
                        values[field.field_id] = field.field_value;
                    }
                });
                setCustomFieldValues(values);
            } catch (err) {
                console.error('Error al cargar valores de campos personalizados:', err);
            }
        }

        setShowTaskModal(true);
    };

    // Guardar tarea
    const handleSubmitTask = async (e) => {
        e.preventDefault();
        try {
            let savedTask;
            if (editingTask) {
                const res = await taskService.update(editingTask.id, taskFormData);
                savedTask = res.data.data;
            } else {
                const res = await taskService.create(taskFormData);
                savedTask = res.data.data;
            }

            // Guardar valores de campos personalizados
            if (savedTask && customFields.length > 0) {
                for (const field of customFields) {
                    const value = customFieldValues[field.id];
                    if (value !== undefined && value !== '') {
                        await customFieldService.saveTaskFieldValue(savedTask.id, field.id, value);
                    }
                }
            }

            setShowTaskModal(false);
            loadData();
        } catch (err) {
            alert('Error al guardar tarea: ' + (err.response?.data?.message || err.message));
        }
    };

    const handleTaskFormChange = (e) => {
        const { name, value } = e.target;
        setTaskFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleCustomFieldChange = (fieldId, value) => {
        setCustomFieldValues(prev => ({
            ...prev,
            [fieldId]: value
        }));
    };

    // Drag and Drop handlers
    const handleDragStart = (task) => {
        setDraggedTask(task);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = async (sectionId) => {
        if (draggedTask && draggedTask.section_id !== sectionId) {
            try {
                await taskService.move(draggedTask.id, sectionId);
                loadData();
            } catch (err) {
                alert('Error al mover tarea: ' + err.message);
            }
        }
        setDraggedTask(null);
    };

    // Obtener tareas por sección
    const getTasksBySection = (sectionId) => {
        return tasks.filter(task => task.section_id === sectionId && !task.is_archived);
    };

    // Renderizar campo personalizado
    const renderCustomField = (field) => {
        const value = customFieldValues[field.id] || field.default_value || '';

        switch (field.field_type) {
            case 'text':
                return (
                    <input
                        type="text"
                        value={value}
                        onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
                        placeholder={field.placeholder}
                        required={field.is_required}
                    />
                );
            case 'number':
                return (
                    <input
                        type="number"
                        value={value}
                        onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
                        placeholder={field.placeholder}
                        required={field.is_required}
                    />
                );
            case 'date':
                return (
                    <input
                        type="date"
                        value={value}
                        onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
                        required={field.is_required}
                    />
                );
            case 'textarea':
                return (
                    <textarea
                        value={value}
                        onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
                        placeholder={field.placeholder}
                        required={field.is_required}
                        rows="3"
                    />
                );
            case 'checkbox':
                return (
                    <input
                        type="checkbox"
                        checked={value === 'true' || value === true}
                        onChange={(e) => handleCustomFieldChange(field.id, e.target.checked.toString())}
                    />
                );
            case 'select':
                const options = field.field_options ? field.field_options.split('\n') : [];
                return (
                    <select
                        value={value}
                        onChange={(e) => handleCustomFieldChange(field.id, e.target.value)}
                        required={field.is_required}
                    >
                        <option value="">Seleccionar...</option>
                        {options.map((opt, idx) => (
                            <option key={idx} value={opt.trim()}>{opt.trim()}</option>
                        ))}
                    </select>
                );
            default:
                return null;
        }
    };

    if (loading) {
        return (
            <div className="taskboard-container">
                <div className="loading">Cargando...</div>
            </div>
        );
    }

    return (
        <div className="taskboard-container">
            {/* Navbar */}
            <nav className="navbar">
                <div className="nav-brand">Gestor de Tareas</div>
                <div className="nav-links">
                    <button onClick={handleHome} className="nav-btn">
                        Home
                    </button>
                    {isAdmin() && (
                        <button onClick={handleAdminPanel} className="nav-btn">
                            Panel Admin
                        </button>
                    )}
                    <button onClick={handleLogout} className="nav-btn logout-btn">
                        Cerrar Sesión
                    </button>
                </div>
            </nav>

            {/* Header */}
            <div className="taskboard-header">
                <div>
                    <h1>Tablero de Tareas</h1>
                    <p className="user-info">Usuario: <strong>{user?.username}</strong></p>
                </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            {/* Tablero Kanban */}
            <div className="kanban-board">
                {sections.map(section => (
                    <div
                        key={section.id}
                        className="kanban-column"
                        onDragOver={handleDragOver}
                        onDrop={() => handleDrop(section.id)}
                    >
                        {/* Header de la columna */}
                        <div className="column-header" style={{ backgroundColor: section.color }}>
                            <h3>{section.name}</h3>
                            <span className="task-count">
                                {getTasksBySection(section.id).length}
                            </span>
                        </div>

                        {/* Botón para crear tarea */}
                        <button
                            className="btn-create-task"
                            onClick={() => handleCreateTask(section.id)}
                        >
                            + Nueva Tarea
                        </button>

                        {/* Lista de tareas */}
                        <div className="tasks-list">
                            {getTasksBySection(section.id).map(task => (
                                <div
                                    key={task.id}
                                    className="task-card"
                                    draggable
                                    onDragStart={() => handleDragStart(task)}
                                    onClick={() => handleEditTask(task)}
                                >
                                    {/* Tag de la tarea */}
                                    {task.tag_id && (
                                        <div
                                            className="task-tag"
                                            style={{
                                                backgroundColor: tags.find(t => t.id === task.tag_id)?.color || '#3498db'
                                            }}
                                        >
                                            {tags.find(t => t.id === task.tag_id)?.name}
                                        </div>
                                    )}

                                    {/* Información de la tarea */}
                                    <h4 className="task-title">{task.job_name}</h4>
                                    <p className="task-client">{task.client_name}</p>

                                    {task.phone && (
                                        <p className="task-phone">{task.phone}</p>
                                    )}

                                    <div className="task-footer">
                                        <div className="task-cost">
                                            ${parseFloat(task.job_cost || 0).toLocaleString()}
                                        </div>
                                        {task.delivery_date && (
                                            <div className="task-date">
                                                {new Date(task.delivery_date).toLocaleDateString()}
                                            </div>
                                        )}
                                    </div>

                                    {/* Usuario que creó la tarea */}
                                    <div className="task-user">
                                        Por: {task.created_by_username || 'Desconocido'}
                                    </div>
                                </div>
                            ))}

                            {getTasksBySection(section.id).length === 0 && (
                                <div className="empty-column">
                                    No hay tareas en esta sección
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal de tarea */}
            {showTaskModal && (
                <div className="modal-overlay" onClick={() => setShowTaskModal(false)}>
                    <div className="modal-content task-modal" onClick={(e) => e.stopPropagation()}>
                        <h2>{editingTask ? 'Editar Tarea' : 'Nueva Tarea'}</h2>
                        <form onSubmit={handleSubmitTask}>
                            {/* Campos default */}
                            <div className="form-group">
                                <label>Nombre del Cliente *</label>
                                <input
                                    type="text"
                                    name="client_name"
                                    value={taskFormData.client_name || ''}
                                    onChange={handleTaskFormChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Nombre de la Tarea *</label>
                                <input
                                    type="text"
                                    name="job_name"
                                    value={taskFormData.job_name || ''}
                                    onChange={handleTaskFormChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Teléfono</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={taskFormData.phone || ''}
                                    onChange={handleTaskFormChange}
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Costo del Pedido *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        name="job_cost"
                                        value={taskFormData.job_cost || ''}
                                        onChange={handleTaskFormChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Fecha de Entrega</label>
                                    <input
                                        type="date"
                                        name="delivery_date"
                                        value={taskFormData.delivery_date || ''}
                                        onChange={handleTaskFormChange}
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Etiqueta</label>
                                    <select
                                        name="tag_id"
                                        value={taskFormData.tag_id || ''}
                                        onChange={handleTaskFormChange}
                                    >
                                        <option value="">Sin etiqueta</option>
                                        {tags.map(tag => (
                                            <option key={tag.id} value={tag.id}>
                                                {tag.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Estado</label>
                                    <select
                                        name="section_id"
                                        value={taskFormData.section_id || ''}
                                        onChange={handleTaskFormChange}
                                        required
                                    >
                                        {sections.map(section => (
                                            <option key={section.id} value={section.id}>
                                                {section.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Campos personalizados */}
                            {customFields.length > 0 && (
                                <div className="custom-fields-section">
                                    <h3>Campos Adicionales</h3>
                                    {customFields.map(field => (
                                        <div key={field.id} className="form-group">
                                            <label>
                                                {field.field_label}
                                                {field.is_required && ' *'}
                                            </label>
                                            {renderCustomField(field)}
                                            {field.help_text && (
                                                <small>{field.help_text}</small>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="modal-actions">
                                <button type="submit" className="btn-primary">
                                    Guardar
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowTaskModal(false)}
                                    className="btn-secondary"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default TaskBoard;
