
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import Database from 'better-sqlite3';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET =
  process.env.JWT_SECRET || 'development-only-secret';

const PORT = Number(process.env.PORT) || 3000;

const db = new Database('database.sqlite');

// Initialize Database
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE,
    password TEXT,
    displayName TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS transformations (
    id TEXT PRIMARY KEY,
    userId TEXT,
    type TEXT,
    originalUrl TEXT,
    transformedUrl TEXT,
    style TEXT,
    styleDescription TEXT,
    config TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(userId) REFERENCES users(id)
  );
`);

// Ensure columns exist if table was created before
try {
  db.exec('ALTER TABLE transformations ADD COLUMN styleDescription TEXT');
} catch {}

try {
  db.exec('ALTER TABLE transformations ADD COLUMN config TEXT');
} catch {}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  app.use(cors({
    origin: true,
    credentials: true
  }));

  app.use(cookieParser());

  // Auth Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      req.user = user;
      next();
    });
  };

  // Auth Routes
  app.post('/api/auth/signup', async (req, res) => {
    const { email, password, name } = req.body;

    try {
      if (!email || !password || !name) {
        return res.status(400).json({
          error: 'Name, email and password are required'
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const id = Math.random().toString(36).substring(2, 15);

      const stmt = db.prepare(
        'INSERT INTO users (id, email, password, displayName) VALUES (?, ?, ?, ?)'
      );

      stmt.run(id, email, hashedPassword, name);

      const token = jwt.sign(
        { id, email, displayName: name },
        JWT_SECRET
      );

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });

      res.json({
        user: { id, email, displayName: name }
      });

    } catch (err: any) {
      if (err.message?.includes('UNIQUE constraint failed')) {
        return res.status(400).json({
          error: 'Email already in use'
        });
      }

      console.error('Signup error:', err);

      res.status(500).json({
        error: 'Failed to create account'
      });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    try {
      const user = db.prepare(
        'SELECT * FROM users WHERE email = ?'
      ).get(email) as any;

      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({
          error: 'Invalid email or password'
        });
      }

      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          displayName: user.displayName
        },
        JWT_SECRET
      );

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });

      res.json({
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName
        }
      });

    } catch (err) {
      console.error('Login error:', err);

      res.status(500).json({
        error: 'Login failed'
      });
    }
  });

  app.get('/api/auth/me', (req, res) => {
    const token = req.cookies.token;

    if (!token) {
      return res.json({ user: null });
    }

    jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
      if (err) {
        return res.json({ user: null });
      }

      res.json({ user: decoded });
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });

    res.json({ success: true });
  });

  // Transformation Routes
  app.get('/api/transformations', authenticateToken, (req: any, res) => {
    const rows = db.prepare(
      'SELECT * FROM transformations WHERE userId = ? ORDER BY createdAt DESC'
    ).all(req.user.id);

    res.json(rows);
  });

  app.post('/api/transformations', authenticateToken, (req: any, res) => {
    const {
      type,
      originalUrl,
      transformedUrl,
      style,
      styleDescription,
      config
    } = req.body;

    const id = Math.random().toString(36).substring(2, 15);
    const configStr = config ? JSON.stringify(config) : null;

    const stmt = db.prepare(`
      INSERT INTO transformations
      (id, userId, type, originalUrl, transformedUrl, style, styleDescription, config)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      req.user.id,
      type,
      originalUrl,
      transformedUrl,
      style,
      styleDescription,
      configStr
    );

    res.json({
      id,
      type,
      originalUrl,
      transformedUrl,
      style,
      styleDescription,
      config
    });
  });

  app.delete('/api/transformations/:id', authenticateToken, (req: any, res) => {
    const stmt = db.prepare(
      'DELETE FROM transformations WHERE id = ? AND userId = ?'
    );

    const result = stmt.run(req.params.id, req.user.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Not found' });
    }

    res.json({ success: true });
  });

  // Profile Update
  app.put('/api/auth/profile', authenticateToken, async (req: any, res) => {
    const { displayName, email, password } = req.body;
    const userId = req.user.id;

    try {
      if (displayName) {
        db.prepare(
          'UPDATE users SET displayName = ? WHERE id = ?'
        ).run(displayName, userId);
      }

      if (email) {
        const existingUser = db.prepare(
          'SELECT id FROM users WHERE email = ? AND id != ?'
        ).get(email, userId);

        if (existingUser) {
          return res.status(400).json({
            error: 'Email already in use'
          });
        }

        db.prepare(
          'UPDATE users SET email = ? WHERE id = ?'
        ).run(email, userId);
      }

      if (password) {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.prepare(
          'UPDATE users SET password = ? WHERE id = ?'
        ).run(hashedPassword, userId);
      }

      const updatedUser = db.prepare(
        'SELECT id, email, displayName FROM users WHERE id = ?'
      ).get(userId) as any;

      const token = jwt.sign(
        {
          id: updatedUser.id,
          email: updatedUser.email,
          displayName: updatedUser.displayName
        },
        JWT_SECRET
      );

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });

      res.json({ user: updatedUser });

    } catch (error) {
      console.error('Profile update error:', error);

      res.status(500).json({
        error: 'Failed to update profile'
      });
    }
  });

  // Frontend Configuration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });

    app.use(vite.middlewares);

  } else {
    const distPath = path.resolve(process.cwd(), 'dist');

    app.use(express.static(distPath));

    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Start Server
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
