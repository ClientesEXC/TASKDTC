import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Dashboard.css';

function Dashboard() {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const [tasksSummary, setTasksSummary] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTasksSummary();
    }, []);

    const loadTasksSummary = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:3000/api/tasks/summary', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setTasksSummary(data.data);
            }
        } catch (error) {
            console.log('Sistema de tareas no disponible aún');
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

    const handleTasks = () => {
        // Por ahora mostramos un alert, luego será la página de tareas
        alert('Página de gestión de tareas en desarrollo.\n\nPor ahora puedes usar los endpoints de la API:\n\nGET /api/tasks - Ver tareas\nPOST /api/tasks - Crear tarea\nGET /api/sections - Ver secciones\n\nURL: http://localhost:3000');
    };

    return (
        <div className="dashboard-container">
            <nav className="navbar">
                <div className="nav-brand">Sistema de Gestión</div>
                <div className="nav-links">
                    <button onClick={handleHome} className="nav-btn">
                        🏠 Home
                    </button>
                    <button onClick={handleTasks} className="nav-btn">
                        📋 Tareas
                    </button>
                    {isAdmin() && (
                        <button onClick={handleAdminPanel} className="nav-btn">
                            ⚙️ Panel Admin
                        </button>
                    )}
                    <button onClick={handleLogout} className="nav-btn logout-btn">
                        🚪 Cerrar Sesión
                    </button>
                </div>
            </nav>

            <div className="dashboard-content">
                <div className="welcome-card">
                    <h1>¡Bienvenido, {user?.username}! 👋</h1>
                    <p className="welcome-subtitle">Has iniciado sesión exitosamente</p>

                    <div className="user-info">
                        <div className="info-item">
                            <span className="info-label">Usuario:</span>
                            <span className="info-value">{user?.username}</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">Email:</span>
                            <span className="info-value">{user?.email}</span>
                        </div>
                        <div className="info-item">
                            <span className="info-label">Rol:</span>
                            <span className={`info-value badge-${user?.role?.toLowerCase()}`}>
                                {user?.role}
                            </span>
                        </div>
                    </div>

                    {/* Resumen de Tareas */}
                    {tasksSummary && (
                        <div className="tasks-summary">
                            <h2>📊 Resumen de Tareas</h2>
                            <div className="summary-grid">
                                <div className="summary-card">
                                    <div className="summary-value">{tasksSummary.active_tasks || 0}</div>
                                    <div className="summary-label">Tareas Activas</div>
                                </div>
                                <div className="summary-card">
                                    <div className="summary-value">{tasksSummary.completed_tasks || 0}</div>
                                    <div className="summary-label">Completadas</div>
                                </div>
                                <div className="summary-card urgent">
                                    <div className="summary-value">{tasksSummary.overdue_tasks || 0}</div>
                                    <div className="summary-label">Retrasadas</div>
                                </div>
                                <div className="summary-card">
                                    <div className="summary-value">
                                        ${parseFloat(tasksSummary.total_value || 0).toLocaleString()}
                                    </div>
                                    <div className="summary-label">Valor Total</div>
                                </div>
                                <div className="summary-card success">
                                    <div className="summary-value">
                                        ${parseFloat(tasksSummary.total_collected || 0).toLocaleString()}
                                    </div>
                                    <div className="summary-label">Cobrado</div>
                                </div>
                                <div className="summary-card warning">
                                    <div className="summary-value">
                                        ${parseFloat(tasksSummary.pending_collection || 0).toLocaleString()}
                                    </div>
                                    <div className="summary-label">Por Cobrar</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {isAdmin() && (
                        <div className="admin-notice">
                            <p>🔐 Tienes privilegios de administrador</p>
                            <button onClick={handleAdminPanel} className="btn-secondary">
                                Ir al Panel de Administración
                            </button>
                        </div>
                    )}

                    <div className="quick-actions">
                        <h3>⚡ Acciones Rápidas</h3>
                        <p style={{color: '#666', marginBottom: '15px'}}>
                            El backend del sistema de tareas está 100% funcional.
                            La interfaz visual está en desarrollo.
                        </p>
                        <button onClick={handleTasks} className="btn-primary">
                            📋 Info del Sistema de Tareas
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;