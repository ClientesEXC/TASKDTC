# 🚀 GUÍA DE EXTENSIÓN Y PERSONALIZACIÓN

Esta guía te ayudará a extender y personalizar el sistema según tus necesidades.

## 📋 ÍNDICE

1. [Agregar nuevos campos a usuarios](#agregar-nuevos-campos)
2. [Crear nuevos roles](#crear-nuevos-roles)
3. [Agregar nuevas tablas](#agregar-nuevas-tablas)
4. [Crear nuevos endpoints](#crear-nuevos-endpoints)
5. [Agregar nuevas páginas en el frontend](#agregar-nuevas-páginas)
6. [Personalizar estilos](#personalizar-estilos)
7. [Implementar recuperación de contraseña](#recuperación-de-contraseña)
8. [Agregar autenticación con redes sociales](#auth-social)
9. [Implementar sistema de permisos granulares](#permisos-granulares)

---

## 1. 🔧 Agregar Nuevos Campos a Usuarios

### Paso 1: Modificar la base de datos

```sql
-- Conectarse a la BD
docker-compose exec database psql -U admin -d auth_db

-- Agregar nuevos campos
ALTER TABLE users ADD COLUMN phone VARCHAR(20);
ALTER TABLE users ADD COLUMN address TEXT;
ALTER TABLE users ADD COLUMN birth_date DATE;
```

### Paso 2: Actualizar el modelo (backend/src/models/User.js)

```javascript
// En el método create(), agregar los nuevos campos
static async create(userData) {
    const { username, email, password, role, phone, address, birth_date } = userData;
    
    // ... código existente ...
    
    const query = `
        INSERT INTO users (username, email, password_hash, role_id, phone, address, birth_date)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
    `;
    
    const result = await db.query(query, [username, email, passwordHash, roleId, phone, address, birth_date]);
    return result.rows[0];
}
```

### Paso 3: Actualizar el frontend (pages/Register.js)

```javascript
const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',  // Nuevo campo
    address: '', // Nuevo campo
});

// Agregar los inputs en el form
<div className="form-group">
    <label>Teléfono</label>
    <input
        type="tel"
        name="phone"
        value={formData.phone}
        onChange={handleChange}
    />
</div>
```

---

## 2. 👥 Crear Nuevos Roles

### Paso 1: Agregar rol en la base de datos

```sql
INSERT INTO roles (name, description) VALUES 
    ('MODERATOR', 'Moderador con permisos limitados'),
    ('SUPERVISOR', 'Supervisor de operaciones');
```

### Paso 2: Crear middleware específico (backend/src/middlewares/authMiddleware.js)

```javascript
const isModerator = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: 'No autenticado',
        });
    }

    if (!['ADMIN', 'MODERATOR'].includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            message: 'Acceso denegado',
        });
    }

    next();
};

module.exports = {
    // ... middlewares existentes
    isModerator,
};
```

### Paso 3: Usar en rutas

```javascript
// En userRoutes.js
router.get('/moderate', authenticateToken, isModerator, SomeController.moderate);
```

---

## 3. 🗄️ Agregar Nuevas Tablas

### Ejemplo: Tabla de Posts

```sql
-- Crear tabla
CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear índice
CREATE INDEX idx_posts_user_id ON posts(user_id);

-- Crear vista
CREATE OR REPLACE VIEW vw_posts_with_users AS
SELECT 
    p.*,
    u.username,
    u.email
FROM posts p
INNER JOIN users u ON p.user_id = u.id;
```

### Crear modelo (backend/src/models/Post.js)

```javascript
const db = require('../config/database');

class PostModel {
    static async create(postData) {
        const { title, content, user_id } = postData;
        
        const query = `
            INSERT INTO posts (title, content, user_id)
            VALUES ($1, $2, $3)
            RETURNING *
        `;
        
        const result = await db.query(query, [title, content, user_id]);
        return result.rows[0];
    }

    static async getAll() {
        const query = 'SELECT * FROM vw_posts_with_users';
        const result = await db.query(query);
        return result.rows;
    }

    static async getByUserId(userId) {
        const query = 'SELECT * FROM posts WHERE user_id = $1';
        const result = await db.query(query, [userId]);
        return result.rows;
    }
}

module.exports = PostModel;
```

---

## 4. 🌐 Crear Nuevos Endpoints

### Paso 1: Crear controlador (backend/src/controllers/postController.js)

```javascript
const PostModel = require('../models/Post');

class PostController {
    static async getAll(req, res) {
        try {
            const posts = await PostModel.getAll();
            res.status(200).json({
                success: true,
                data: posts,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }

    static async create(req, res) {
        try {
            const { title, content } = req.body;
            const post = await PostModel.create({
                title,
                content,
                user_id: req.user.id,
            });
            res.status(201).json({
                success: true,
                data: post,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }
}

module.exports = PostController;
```

### Paso 2: Crear rutas (backend/src/routes/postRoutes.js)

```javascript
const express = require('express');
const router = express.Router();
const PostController = require('../controllers/postController');
const { authenticateToken } = require('../middlewares/authMiddleware');

router.get('/', PostController.getAll);
router.post('/', authenticateToken, PostController.create);

module.exports = router;
```

### Paso 3: Registrar rutas (backend/src/server.js)

```javascript
const postRoutes = require('./routes/postRoutes');

// En la sección de rutas
app.use('/api/posts', postRoutes);
```

---

## 5. 📱 Agregar Nuevas Páginas en el Frontend

### Paso 1: Crear la página (frontend/src/pages/Posts.js)

```javascript
import React, { useState, useEffect } from 'react';
import { postService } from '../services/api';

function Posts() {
    const [posts, setPosts] = useState([]);

    useEffect(() => {
        loadPosts();
    }, []);

    const loadPosts = async () => {
        try {
            const response = await postService.getAll();
            setPosts(response.data);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    return (
        <div>
            <h1>Posts</h1>
            {posts.map(post => (
                <div key={post.id}>
                    <h2>{post.title}</h2>
                    <p>{post.content}</p>
                </div>
            ))}
        </div>
    );
}

export default Posts;
```

### Paso 2: Agregar servicio (frontend/src/services/api.js)

```javascript
export const postService = {
    getAll: async () => {
        const response = await api.get('/posts');
        return response.data;
    },

    create: async (postData) => {
        const response = await api.post('/posts', postData);
        return response.data;
    },
};
```

### Paso 3: Agregar ruta (frontend/src/App.js)

```javascript
import Posts from './pages/Posts';

// En el componente Routes
<Route
    path="/posts"
    element={
        <PrivateRoute>
            <Posts />
        </PrivateRoute>
    }
/>
```

---

## 6. 🎨 Personalizar Estilos

### Cambiar colores principales

Edita `frontend/src/styles/index.css`:

```css
:root {
    --primary-color: #667eea;
    --secondary-color: #764ba2;
    --success-color: #28a745;
    --danger-color: #e74c3c;
    --warning-color: #ffc107;
}

body {
    background: linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%);
}
```

### Crear tema oscuro

```css
body.dark-theme {
    --bg-color: #1a1a1a;
    --text-color: #ffffff;
    --card-bg: #2d2d2d;
}
```

---

## 7. 📧 Implementar Recuperación de Contraseña

### Paso 1: Agregar tabla de tokens

```sql
CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Paso 2: Crear servicio de email (backend/src/services/emailService.js)

```javascript
const nodemailer = require('nodemailer');

class EmailService {
    static async sendPasswordReset(email, token) {
        // Configurar transporter
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

        await transporter.sendMail({
            from: process.env.SMTP_FROM,
            to: email,
            subject: 'Recuperación de contraseña',
            html: `<p>Click aquí para restablecer tu contraseña: <a href="${resetUrl}">${resetUrl}</a></p>`,
        });
    }
}

module.exports = EmailService;
```

---

## 8. 🔐 Agregar Autenticación con Google OAuth

### Paso 1: Instalar passport

```bash
docker-compose exec backend npm install passport passport-google-oauth20
```

### Paso 2: Configurar estrategia

```javascript
// backend/src/config/passport.js
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback"
  },
  async (accessToken, refreshToken, profile, done) => {
    // Buscar o crear usuario
    // ...
  }
));
```

---

## 9. 🔒 Implementar Sistema de Permisos Granulares

### Crear tabla de permisos

```sql
CREATE TABLE permissions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT
);

CREATE TABLE role_permissions (
    role_id INTEGER REFERENCES roles(id),
    permission_id INTEGER REFERENCES permissions(id),
    PRIMARY KEY (role_id, permission_id)
);

INSERT INTO permissions (name, description) VALUES
    ('users.create', 'Crear usuarios'),
    ('users.read', 'Ver usuarios'),
    ('users.update', 'Actualizar usuarios'),
    ('users.delete', 'Eliminar usuarios');
```

### Middleware de permisos

```javascript
const hasPermission = (permissionName) => {
    return async (req, res, next) => {
        const query = `
            SELECT p.name 
            FROM permissions p
            INNER JOIN role_permissions rp ON p.id = rp.permission_id
            INNER JOIN roles r ON rp.role_id = r.id
            INNER JOIN users u ON u.role_id = r.id
            WHERE u.id = $1 AND p.name = $2
        `;
        
        const result = await db.query(query, [req.user.id, permissionName]);
        
        if (result.rows.length === 0) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permisos para esta acción',
            });
        }
        
        next();
    };
};
```

---

## 💡 TIPS ADICIONALES

### Testing
```bash
# Instalar Jest
docker-compose exec backend npm install --save-dev jest supertest

# Crear tests
mkdir backend/tests
```

### Logging
```bash
# Instalar Winston
docker-compose exec backend npm install winston
```

### Validación avanzada
```bash
# Instalar Joi
docker-compose exec backend npm install joi
```

---

**¡Estas son solo algunas ideas para extender tu sistema! Las posibilidades son infinitas. 🚀**