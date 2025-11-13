import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminPanel from './pages/AdminPanel';
import TaskBoard from './pages/TaskBoard';

import './styles/App.css';

function App() {
    return (
        <Router>
            <AuthProvider>
                <div className="App">
                    <Routes>
                        {/* Ruta raíz redirige a login */}
                        <Route path="/" element={<Navigate to="/login" />} />

                        {/* Rutas públicas */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />

                        {/* Rutas protegidas */}
                        <Route
                            path="/dashboard"
                            element={
                                <PrivateRoute>
                                    <Dashboard />
                                </PrivateRoute>
                            }
                        />

                        {/* Rutas solo para admin */}
                        <Route
                            path="/admin"
                            element={
                                <PrivateRoute adminOnly={true}>
                                    <AdminPanel />
                                </PrivateRoute>
                            }
                        />

                        {/* Ruta de tareas */}
                        <Route
                            path="/tasks"
                            element={
                                <PrivateRoute>
                                    <TaskBoard />
                                </PrivateRoute>
                            }
                        />

                        {/* Ruta 404 */}
                        <Route path="*" element={<Navigate to="/login" />} />
                    </Routes>
                </div>
            </AuthProvider>
        </Router>
    );
}

export default App;