
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { Pool } from 'pg';
import { randomUUID } from 'crypto';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const PORT = Number(process.env.PORT) || 3000;

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing');
}

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET is missing');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE,
      password TEXT,
      "displayName" TEXT,
      "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS transformations (
      id TEXT PRIMARY KEY,
      "userId" TEXT REFERENCES users(id),
      type TEXT,
      "originalUrl" TEXT,
      "transformedUrl" TEXT,
      style TEXT,
      "styleDescription" TEXT,
      config TEXT,
      "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log('Neon database connected successfully');
}

async function startServer() {
  await initializeDatabase();

  const app = express();

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  app.use(cors({
    origin: true,
    credentials: true
  }));

  app.use(cookieParser());

  const authenticateToken = (req: any, res: any, next: any) => {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    jwt.verify(token, JWT_SECRET!, (err: any, user: any) => {
      if (err) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      req.user = user;
      next();
    });
  };

  // Signup
  app.post('/api/auth/signup', async (req, res) => {
    const { email, password, name } = req.body;

    try {
      if (!email || !password || !name) {
        return res.status(400).json({
          error: 'Name, email and password are required'
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const id = randomUUID();

      await pool.query(
        `INSERT INTO users (id, email, password, "displayName")
         VALUES ($1, $2, $3, $4)`,
        [id, email, hashedPassword, name]
      );

      const token = jwt.sign(
        { id, email, displayName: name },
        JWT_SECRET!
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
      if (err.code === '23505') {
        return res.status(400).json({
          error: 'Email already in use'
        });
      }

      console.error('Signup error:', err);
      res.status(500).json({ error: 'Failed to create account' });
    }
  });

  // Login
  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    try {
      const result = await pool.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );

      const user = result.rows[0];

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
        JWT_SECRET!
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
      res.status(500).json({ error: 'Login failed' });
    }
  });

  // Current user
  app.get('/api/auth/me', (req, res) => {
    const token = req.cookies.token;

    if (!token) {
      return res.json({ user: null });
    }

    jwt.verify(token, JWT_SECRET!, (err: any, decoded: any) => {
      if (err) {
        return res.json({ user: null });
      }

      res.json({ user: decoded });
    });
  });

  // Logout
  app.post('/api/auth/logout', (req, res) => {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });

    res.json({ success: true });
  });

  // Get transformations
  app.get('/api/transformations', authenticateToken, async (req: any, res) => {
    try {
      const result = await pool.query(
        `SELECT * FROM transformations
         WHERE "userId" = $1
         ORDER BY "createdAt" DESC`,
        [req.user.id]
      );

      res.json(result.rows);
    } catch (err) {
      console.error('Fetch transformations error:', err);
      res.status(500).json({ error: 'Failed to fetch transformations' });
    }
  });

  // Save transformation
  app.post('/api/transformations', authenticateToken, async (req: any, res) => {
    try {
      const {
        type,
        originalUrl,
        transformedUrl,
        style,
        styleDescription,
        config
      } = req.body;

      const id = randomUUID();
      const configStr = config ? JSON.stringify(config) : null;

      await pool.query(
        `INSERT INTO transformations
        (id, "userId", type, "originalUrl", "transformedUrl",
         style, "styleDescription", config)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          id,
          req.user.id,
          type,
          originalUrl,
          transformedUrl,
          style,
          styleDescription,
          configStr
        ]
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
    } catch (err) {
      console.error('Save transformation error:', err);
      res.status(500).json({ error: 'Failed to save transformation' });
    }
  });

  // Delete transformation
  app.delete('/api/transformations/:id', authenticateToken, async (req: any, res) => {
    try {
      const result = await pool.query(
        `DELETE FROM transformations
         WHERE id = $1 AND "userId" = $2`,
        [req.params.id, req.user.id]
      );

      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Not found' });
      }

      res.json({ success: true });
    } catch (err) {
      console.error('Delete transformation error:', err);
      res.status(500).json({ error: 'Failed to delete transformation' });
    }
  });

  // Update profile
  app.put('/api/auth/profile', authenticateToken, async (req: any, res) => {
    const { displayName, email, password } = req.body;
    const userId = req.user.id;

    try {
      if (email) {
        const existingUser = await pool.query(
          'SELECT id FROM users WHERE email = $1 AND id != $2',
          [email, userId]
        );

        if (existingUser.rows.length > 0) {
          return res.status(400).json({
            error: 'Email already in use'
          });
        }
      }

      if (displayName) {
        await pool.query(
          'UPDATE users SET "displayName" = $1 WHERE id = $2',
          [displayName, userId]
        );
      }

      if (email) {
        await pool.query(
          'UPDATE users SET email = $1 WHERE id = $2',
          [email, userId]
        );
      }

      if (password) {
        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.query(
          'UPDATE users SET password = $1 WHERE id = $2',
          [hashedPassword, userId]
        );
      }

      const result = await pool.query(
        'SELECT id, email, "displayName" FROM users WHERE id = $1',
        [userId]
      );

      const updatedUser = result.rows[0];

      const token = jwt.sign(
        {
          id: updatedUser.id,
          email: updatedUser.email,
          displayName: updatedUser.displayName
        },
        JWT_SECRET!
      );

      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });

      res.json({ user: updatedUser });

    } catch (err: any) {
      if (err.code === '23505') {
        return res.status(400).json({ error: 'Email already in use' });
      }

      console.error('Profile update error:', err);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  });

  // Frontend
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
