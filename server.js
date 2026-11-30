
// Line 1: Import required packages
require('dotenv').config();

const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.set('trust proxy', 1);

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 1000
    }
}));

// MySQL Connection
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT),
    waitForConnections: true,
    connectionLimit: 10,
    ssl: process.env.DB_SSL === 'true'
        ? { minVersion: 'TLSv1.2' }
        : undefined
});
console.log("Project folder:", __dirname); // Line 47
console.log("Index file:", path.join(__dirname, 'public', 'index.html')); // Line 48
// Homepage
app.get('/', (req, res) => {
    res.redirect('/index.html');
});

// Login Page
app.get('/login', (req, res) => {
    res.redirect('/login.html');
});
// Student Registration
app.post('/api/register', async (req, res) => {
    try {
        const { name, userId, password } = req.body;

        if (!name || !userId || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please fill all fields.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 8 characters.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await db.execute(
            'INSERT INTO users (name, userId, password, role) VALUES (?, ?, ?, ?)',
            [name.trim(), userId.trim(), hashedPassword, 'student']
        );

        res.status(201).json({
            success: true,
            message: 'Registration successful! You can now login.'
        });

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'This Student ID is already registered.'
            });
        }

        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Registration failed. Please try again.'
        });
    }
});

// Login API
app.post('/api/login', async (req, res) => {
    try {
        const { userId, password, role } = req.body;

        if (!userId || !password ||
            !['student', 'staff'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid login details.'
            });
        }

        const [rows] = await db.execute(
            'SELECT * FROM users WHERE userId = ? AND role = ?',
            [userId.trim(), role]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid ID or Password.'
            });
        }

        const user = rows[0];

        const validPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid ID or Password.'
            });
        }

        req.session.user = {
            id: user.id,
            name: user.name,
            userId: user.userId,
            role: user.role
        };

        res.json({
            success: true,
            message: 'Login successful!',
            name: user.name,
            role: user.role
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Server error. Please try again.'
        });
    }
});

// Check logged-in user
app.get('/api/me', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Please login first.'
        });
    }

    res.json({
        success: true,
        user: req.session.user
    });
});

// Logout
app.post('/api/logout', (req, res) => {
    req.session.destroy(() => {
        res.json({
            success: true,
            message: 'Logged out successfully.'
        });
    });
});

// Start Server
async function startServer() {
    try {
        await db.query('SELECT 1');

        console.log('MySQL Connected Successfully!');

        app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});

    } catch (error) {
        console.error('Database connection failed:', error);
    }
}

startServer();
