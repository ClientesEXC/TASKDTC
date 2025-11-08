import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/api';
import '../styles/Admin.css';

function AdminPanel() {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        role: 'USER',
    });

    // Verificar que sea admin
    useEffect(() => {
        if (!isAdmin()) {
            navigate('/dashboard');
        }
    }, [isAdmin, navigate]);

    // Cargar usuarios
    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            setLoading(true);
            const response = await userService.getAll();
            setUsers(response.data);
        } catch (err) {
            setError('Error al cargar usuarios');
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

    const handleCreate = () => {
        setEditingUser(null);
        setFormData({
            username: '',
            email: '',
            password: '',
            role: 'USER',
        });
        setShowModal(true);
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        setFormData({
            username: user.username,
            email: user.email,
            password: '',
            role: user.role_name,
        });
        setShowModal(true);
    };

    const handleDelete = async (userId) => {
        if (window.confirm('¿Estás seguro de eliminar este usuario?')) {
            try {
                await userService.delete(userId);
                loadUsers();
            } catch (err) {
                alert('Error al eliminar usuario');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingUser) {
                await userService.update(editingUser.id, formData);
            } else {
                await userService.create(formData);
            }
            setShowModal(false);
            loadUsers();
        } catch (err) {
            alert(err.response?.data?.message || 'Error al guardar usuario');
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    if (loading) {
        return <div className="loading">Cargando...</div>;
    }

    return (
        <div className="admin-container">
            <nav className="navbar">
                <div className="nav-brand">Panel de Administración</div>
                <div className="nav-links">
                    <button onClick={handleHome} className="nav-btn">
                        🏠 Home
                    </button>
                    <button onClick={handleLogout} className="nav-btn logout-btn">
                        🚪 Cerrar Sesión
                    </button>
                </div>
            </nav>

            <div className="admin-content">
                <div className="admin-header">
                    <h1>Gestión de Usuarios</h1>
                    <button onClick={handleCreate} className="btn-primary">
                        ➕ Nuevo Usuario
                    </button>
                </div>

                {error && <div className="error-message">{error}</div>}

                <div className="users-table-container">
                    <table className="users-table">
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
                                    <button
                                        onClick={() => handleEdit(u)}
                                        className="btn-action btn-edit"
                                    >
                                        ✏️ Editar
                                    </button>
                                    {u.id !== user?.id && (
                                        <button
                                            onClick={() => handleDelete(u.id)}
                                            className="btn-action btn-delete"
                                        >
                                            🗑️ Eliminar
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>{editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Usuario</label>
                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>
                                    Contraseña {editingUser && '(dejar vacío para no cambiar)'}
                                </label>
                                <input
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required={!editingUser}
                                />
                            </div>
                            <div className="form-group">
                                <label>Rol</label>
                                <select name="role" value={formData.role} onChange={handleChange}>
                                    <option value="USER">USER</option>
                                    <option value="ADMIN">ADMIN</option>
                                </select>
                            </div>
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