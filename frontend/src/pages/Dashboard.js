import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Dashboard.css';

function Dashboard() {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();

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

    return (
        <div className="dashboard-container">
            <nav className="navbar">
                <div className="nav-brand">Sistema de Autenticación</div>
                <div className="nav-links">
                    <button onClick={handleHome} className="nav-btn">
                        🏠 Home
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

                    {isAdmin() && (
                        <div className="admin-notice">
                            <p>🔐 Tienes privilegios de administrador</p>
                            <button onClick={handleAdminPanel} className="btn-secondary">
                                Ir al Panel de Administración
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Dashboard;