import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userService, sectionService, tagService, customFieldService } from '../services/api';
import '../styles/Admin.css';

function AdminPanel() {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('users');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Datos
    const [users, setUsers] = useState([]);
    const [sections, setSections] = useState([]);
    const [tags, setTags] = useState([]);
    const [customFields, setCustomFields] = useState([]);

    // Modales
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState('');
    const [editingItem, setEditingItem] = useState(null);

    // Form data genérico
    const [formData, setFormData] = useState({});

    // Verificar que sea admin
    useEffect(() => {
        if (!isAdmin()) {
            navigate('/dashboard');
        }
    }, [isAdmin, navigate]);

    // Cargar datos según tab activo
    useEffect(() => {
        loadData();
    }, [activeTab]);

    const loadData = async () => {
        try {
            setLoading(true);
            setError('');

            switch (activeTab) {
                case 'users':
                    const usersRes = await userService.getAll();
                    setUsers(usersRes.data);
                    break;
                case 'sections':
                    const sectionsRes = await sectionService.getAll();
                    setSections(sectionsRes.data);
                    break;
                case 'tags':
                    const tagsRes = await tagService.getAll();
                    setTags(tagsRes.data);
                    break;
                case 'fields':
                    const fieldsRes = await customFieldService.getAll();
                    setCustomFields(fieldsRes.data);
                    break;
                default:
                    break;
            }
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

    // Abrir modal para crear
    const handleCreate = () => {
        setEditingItem(null);
        setModalType(activeTab);

        // Inicializar formData según el tipo
        switch (activeTab) {
            case 'users':
                setFormData({ username: '', email: '', password: '', role: 'USER' });
                break;
            case 'sections':
                setFormData({ name: '', description: '', color: '#3498db', order_position: 0 });
                break;
            case 'tags':
                setFormData({ name: '', description: '', color: '#3498db' });
                break;
            case 'fields':
                setFormData({
                    field_name: '',
                    field_label: '',
                    field_type: 'text',
                    is_required: false,
                    is_active: true,
                    placeholder: '',
                    help_text: '',
                    default_value: ''
                });
                break;
            default:
                break;
        }

        setShowModal(true);
    };

    // Abrir modal para editar
    const handleEdit = (item) => {
        setEditingItem(item);
        setModalType(activeTab);

        // Cargar datos en el formulario
        switch (activeTab) {
            case 'users':
                setFormData({
                    username: item.username,
                    email: item.email,
                    password: '',
                    role: item.role_name
                });
                break;
            case 'sections':
                setFormData({
                    name: item.name,
                    description: item.description || '',
                    color: item.color || '#3498db',
                    order_position: item.order_position || 0
                });
                break;
            case 'tags':
                setFormData({
                    name: item.name,
                    description: item.description || '',
                    color: item.color || '#3498db'
                });
                break;
            case 'fields':
                setFormData({
                    field_name: item.field_name,
                    field_label: item.field_label,
                    field_type: item.field_type,
                    is_required: item.is_required,
                    is_active: item.is_active,
                    placeholder: item.placeholder || '',
                    help_text: item.help_text || '',
                    default_value: item.default_value || '',
                    field_options: item.field_options || ''
                });
                break;
            default:
                break;
        }

        setShowModal(true);
    };

    // Eliminar item
    const handleDelete = async (item) => {
        if (!window.confirm('¿Estás seguro de eliminar este elemento?')) return;

        try {
            switch (activeTab) {
                case 'users':
                    await userService.delete(item.id);
                    break;
                case 'sections':
                    await sectionService.delete(item.id);
                    break;
                case 'tags':
                    await tagService.delete(item.id);
                    break;
                case 'fields':
                    await customFieldService.delete(item.id);
                    break;
                default:
                    break;
            }
            loadData();
        } catch (err) {
            alert('Error al eliminar: ' + err.message);
        }
    };

    // Guardar (crear o editar)
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            switch (activeTab) {
                case 'users':
                    if (editingItem) {
                        await userService.update(editingItem.id, formData);
                    } else {
                        await userService.create(formData);
                    }
                    break;
                case 'sections':
                    if (editingItem) {
                        await sectionService.update(editingItem.id, formData);
                    } else {
                        await sectionService.create(formData);
                    }
                    break;
                case 'tags':
                    if (editingItem) {
                        await tagService.update(editingItem.id, formData);
                    } else {
                        await tagService.create(formData);
                    }
                    break;
                case 'fields':
                    if (editingItem) {
                        await customFieldService.update(editingItem.id, formData);
                    } else {
                        await customFieldService.create(formData);
                    }
                    break;
                default:
                    break;
            }
            setShowModal(false);
            loadData();
        } catch (err) {
            alert('Error al guardar: ' + (err.response?.data?.message || err.message));
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    // Renderizar contenido según tab activo
    const renderContent = () => {
        if (loading) return <div className="loading">Cargando...</div>;

        switch (activeTab) {
            case 'users':
                return renderUsersTable();
            case 'sections':
                return renderSectionsTable();
            case 'tags':
                return renderTagsTable();
            case 'fields':
                return renderCustomFieldsTable();
            default:
                return null;
        }
    };

    const renderUsersTable = () => (
        <div className="table-container">
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Usuario</th>
                        <th>Email</th>
                        <th>Rol</th>
                        <th>Estado</th>
                        <th>Último Acceso</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((u) => (
                        <tr key={u.id}>
                            <td>{u.username}</td>
                            <td>{u.email}</td>
                            <td>
                                <span className={`badge badge-${u.role_name?.toLowerCase()}`}>
                                    {u.role_name}
                                </span>
                            </td>
                            <td>
                                <span className={`status ${u.is_active ? 'active' : 'inactive'}`}>
                                    {u.is_active ? 'Activo' : 'Inactivo'}
                                </span>
                            </td>
                            <td>
                                {u.last_login
                                    ? new Date(u.last_login).toLocaleDateString()
                                    : 'Nunca'}
                            </td>
                            <td>
                                <button onClick={() => handleEdit(u)} className="btn-action btn-edit">
                                    Editar
                                </button>
                                {u.id !== user?.id && (
                                    <button onClick={() => handleDelete(u)} className="btn-action btn-delete">
                                        Eliminar
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    const renderSectionsTable = () => (
        <div className="table-container">
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Nombre</th>
                        <th>Descripción</th>
                        <th>Color</th>
                        <th>Orden</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {sections.map((s) => (
                        <tr key={s.id}>
                            <td>{s.name}</td>
                            <td>{s.description || '-'}</td>
                            <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div
                                        style={{
                                            width: '30px',
                                            height: '30px',
                                            backgroundColor: s.color,
                                            borderRadius: '4px',
                                            border: '1px solid #ddd'
                                        }}
                                    ></div>
                                    <span>{s.color}</span>
                                </div>
                            </td>
                            <td>{s.order_position}</td>
                            <td>
                                <button onClick={() => handleEdit(s)} className="btn-action btn-edit">
                                    Editar
                                </button>
                                <button onClick={() => handleDelete(s)} className="btn-action btn-delete">
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    const renderTagsTable = () => (
        <div className="table-container">
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Nombre</th>
                        <th>Descripción</th>
                        <th>Color</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {tags.map((t) => (
                        <tr key={t.id}>
                            <td>{t.name}</td>
                            <td>{t.description || '-'}</td>
                            <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div
                                        style={{
                                            width: '30px',
                                            height: '30px',
                                            backgroundColor: t.color,
                                            borderRadius: '4px',
                                            border: '1px solid #ddd'
                                        }}
                                    ></div>
                                    <span>{t.color}</span>
                                </div>
                            </td>
                            <td>
                                <button onClick={() => handleEdit(t)} className="btn-action btn-edit">
                                    Editar
                                </button>
                                <button onClick={() => handleDelete(t)} className="btn-action btn-delete">
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    const renderCustomFieldsTable = () => (
        <div className="table-container">
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Nombre del Campo</th>
                        <th>Etiqueta</th>
                        <th>Tipo</th>
                        <th>Obligatorio</th>
                        <th>Activo</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {customFields.map((f) => (
                        <tr key={f.id}>
                            <td><code>{f.field_name}</code></td>
                            <td>{f.field_label}</td>
                            <td>
                                <span className="badge">{f.field_type}</span>
                            </td>
                            <td>
                                <span className={`status ${f.is_required ? 'active' : 'inactive'}`}>
                                    {f.is_required ? 'Sí' : 'No'}
                                </span>
                            </td>
                            <td>
                                <span className={`status ${f.is_active ? 'active' : 'inactive'}`}>
                                    {f.is_active ? 'Activo' : 'Inactivo'}
                                </span>
                            </td>
                            <td>
                                <button onClick={() => handleEdit(f)} className="btn-action btn-edit">
                                    Editar
                                </button>
                                <button onClick={() => handleDelete(f)} className="btn-action btn-delete">
                                    Eliminar
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    // Renderizar formulario del modal
    const renderModalForm = () => {
        switch (modalType) {
            case 'users':
                return (
                    <>
                        <div className="form-group">
                            <label>Usuario</label>
                            <input
                                type="text"
                                name="username"
                                value={formData.username || ''}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email || ''}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Contraseña {editingItem && '(dejar vacío para no cambiar)'}</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password || ''}
                                onChange={handleChange}
                                required={!editingItem}
                            />
                        </div>
                        <div className="form-group">
                            <label>Rol</label>
                            <select name="role" value={formData.role || 'USER'} onChange={handleChange}>
                                <option value="USER">USER</option>
                                <option value="ADMIN">ADMIN</option>
                            </select>
                        </div>
                    </>
                );

            case 'sections':
                return (
                    <>
                        <div className="form-group">
                            <label>Nombre</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name || ''}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Descripción</label>
                            <textarea
                                name="description"
                                value={formData.description || ''}
                                onChange={handleChange}
                                rows="3"
                            />
                        </div>
                        <div className="form-group">
                            <label>Color</label>
                            <input
                                type="color"
                                name="color"
                                value={formData.color || '#3498db'}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="form-group">
                            <label>Orden</label>
                            <input
                                type="number"
                                name="order_position"
                                value={formData.order_position || 0}
                                onChange={handleChange}
                            />
                        </div>
                    </>
                );

            case 'tags':
                return (
                    <>
                        <div className="form-group">
                            <label>Nombre</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name || ''}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Descripción</label>
                            <textarea
                                name="description"
                                value={formData.description || ''}
                                onChange={handleChange}
                                rows="3"
                            />
                        </div>
                        <div className="form-group">
                            <label>Color</label>
                            <input
                                type="color"
                                name="color"
                                value={formData.color || '#3498db'}
                                onChange={handleChange}
                            />
                        </div>
                    </>
                );

            case 'fields':
                return (
                    <>
                        <div className="form-group">
                            <label>Nombre del Campo (ID único)</label>
                            <input
                                type="text"
                                name="field_name"
                                value={formData.field_name || ''}
                                onChange={handleChange}
                                placeholder="ej: delivery_time"
                                required
                                disabled={editingItem}
                            />
                            <small>Solo letras, números y guiones bajos. No se puede cambiar después.</small>
                        </div>
                        <div className="form-group">
                            <label>Etiqueta (nombre visible)</label>
                            <input
                                type="text"
                                name="field_label"
                                value={formData.field_label || ''}
                                onChange={handleChange}
                                placeholder="ej: Tiempo de Entrega"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Tipo de Campo</label>
                            <select name="field_type" value={formData.field_type || 'text'} onChange={handleChange}>
                                <option value="text">Texto</option>
                                <option value="number">Número</option>
                                <option value="date">Fecha</option>
                                <option value="textarea">Área de texto</option>
                                <option value="checkbox">Checkbox</option>
                                <option value="select">Select (Opciones)</option>
                            </select>
                        </div>
                        {formData.field_type === 'select' && (
                            <div className="form-group">
                                <label>Opciones (una por línea)</label>
                                <textarea
                                    name="field_options"
                                    value={formData.field_options || ''}
                                    onChange={handleChange}
                                    rows="4"
                                    placeholder="Opción 1&#10;Opción 2&#10;Opción 3"
                                />
                            </div>
                        )}
                        <div className="form-group">
                            <label>Placeholder</label>
                            <input
                                type="text"
                                name="placeholder"
                                value={formData.placeholder || ''}
                                onChange={handleChange}
                                placeholder="ej: Ingrese el tiempo estimado"
                            />
                        </div>
                        <div className="form-group">
                            <label>Valor por defecto</label>
                            <input
                                type="text"
                                name="default_value"
                                value={formData.default_value || ''}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="form-group">
                            <label>Texto de ayuda</label>
                            <input
                                type="text"
                                name="help_text"
                                value={formData.help_text || ''}
                                onChange={handleChange}
                                placeholder="Información adicional para el usuario"
                            />
                        </div>
                        <div className="form-group-checkbox">
                            <label>
                                <input
                                    type="checkbox"
                                    name="is_required"
                                    checked={formData.is_required || false}
                                    onChange={handleChange}
                                />
                                Campo obligatorio
                            </label>
                        </div>
                        <div className="form-group-checkbox">
                            <label>
                                <input
                                    type="checkbox"
                                    name="is_active"
                                    checked={formData.is_active !== false}
                                    onChange={handleChange}
                                />
                                Campo activo (visible en formularios)
                            </label>
                        </div>
                    </>
                );

            default:
                return null;
        }
    };

    const getModalTitle = () => {
        const action = editingItem ? 'Editar' : 'Nuevo';
        switch (modalType) {
            case 'users':
                return `${action} Usuario`;
            case 'sections':
                return `${action} Estado`;
            case 'tags':
                return `${action} Etiqueta`;
            case 'fields':
                return `${action} Campo Personalizado`;
            default:
                return '';
        }
    };

    const getTabTitle = () => {
        switch (activeTab) {
            case 'users':
                return 'Gestión de Usuarios';
            case 'sections':
                return 'Gestión de Estados';
            case 'tags':
                return 'Gestión de Etiquetas';
            case 'fields':
                return 'Campos Personalizados';
            default:
                return '';
        }
    };

    return (
        <div className="admin-container">
            <nav className="navbar">
                <div className="nav-brand">Panel de Administración</div>
                <div className="nav-links">
                    <button onClick={handleHome} className="nav-btn">
                        Home
                    </button>
                    <button onClick={handleLogout} className="nav-btn logout-btn">
                        Cerrar Sesión
                    </button>
                </div>
            </nav>

            <div className="admin-content">
                {/* Tabs */}
                <div className="tabs-container">
                    <button
                        className={`tab ${activeTab === 'users' ? 'active' : ''}`}
                        onClick={() => setActiveTab('users')}
                    >
                        Usuarios
                    </button>
                    <button
                        className={`tab ${activeTab === 'sections' ? 'active' : ''}`}
                        onClick={() => setActiveTab('sections')}
                    >
                        Estados
                    </button>
                    <button
                        className={`tab ${activeTab === 'tags' ? 'active' : ''}`}
                        onClick={() => setActiveTab('tags')}
                    >
                        Etiquetas
                    </button>
                    <button
                        className={`tab ${activeTab === 'fields' ? 'active' : ''}`}
                        onClick={() => setActiveTab('fields')}
                    >
                        Campos Personalizados
                    </button>
                </div>

                {/* Header */}
                <div className="admin-header">
                    <h1>{getTabTitle()}</h1>
                    <button onClick={handleCreate} className="btn-primary">
                        Nuevo
                    </button>
                </div>

                {error && <div className="error-message">{error}</div>}

                {/* Contenido */}
                {renderContent()}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>{getModalTitle()}</h2>
                        <form onSubmit={handleSubmit}>
                            {renderModalForm()}
                            <div className="modal-actions">
                                <button type="submit" className="btn-primary">
                                    Guardar
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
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

export default AdminPanel;
