/**
 * Angular SPA - Node.js/Express Backend
 * Simulates a full user management API with JWT auth, async delays, and role-based access
 */

const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'angular-spa-secret-2024';

app.use(cors({ origin: '*' }));
app.use(bodyParser.json());

// ─────────────────────────────────────────────
// IN-MEMORY "DATABASE" (simulates XML/Mongo/Dynamo)
// ─────────────────────────────────────────────
const db = {
  users: [
    {
      id: 'u001',
      userId: 'admin',
      password: bcrypt.hashSync('admin123', 8),
      name: 'Administrator',
      email: 'admin@company.com',
      role: 'Admin',
      department: 'IT',
      createdAt: '2024-01-01T00:00:00Z',
      active: true,
    },
    {
      id: 'u002',
      userId: 'jdoe',
      password: bcrypt.hashSync('pass123', 8),
      name: 'John Doe',
      email: 'john.doe@company.com',
      role: 'General User',
      department: 'Engineering',
      createdAt: '2024-02-15T00:00:00Z',
      active: true,
    },
    {
      id: 'u003',
      userId: 'asmith',
      password: bcrypt.hashSync('pass123', 8),
      name: 'Alice Smith',
      email: 'alice.smith@company.com',
      role: 'General User',
      department: 'Marketing',
      createdAt: '2024-03-10T00:00:00Z',
      active: true,
    },
    {
      id: 'u004',
      userId: 'bjones',
      password: bcrypt.hashSync('pass123', 8),
      name: 'Bob Jones',
      email: 'bob.jones@company.com',
      role: 'General User',
      department: 'Finance',
      createdAt: '2024-04-05T00:00:00Z',
      active: false,
    },
  ],

  records: [
    { id: 'r001', title: 'Q1 Sales Report', category: 'Finance', status: 'Completed', priority: 'High', ownerId: 'u002', createdAt: '2024-01-10', visibility: 'private' },
    { id: 'r002', title: 'Product Roadmap 2024', category: 'Engineering', status: 'In Progress', priority: 'Critical', ownerId: 'u002', createdAt: '2024-01-20', visibility: 'private' },
    { id: 'r003', title: 'Marketing Campaign', category: 'Marketing', status: 'Pending', priority: 'Medium', ownerId: 'u003', createdAt: '2024-02-05', visibility: 'private' },
    { id: 'r004', title: 'Infrastructure Audit', category: 'IT', status: 'Completed', priority: 'High', ownerId: 'u001', createdAt: '2024-02-15', visibility: 'public' },
    { id: 'r005', title: 'Budget Allocation FY2024', category: 'Finance', status: 'In Progress', priority: 'Critical', ownerId: 'u004', createdAt: '2024-03-01', visibility: 'public' },
    { id: 'r006', title: 'Employee Handbook Update', category: 'HR', status: 'Pending', priority: 'Low', ownerId: 'u002', createdAt: '2024-03-12', visibility: 'private' },
    { id: 'r007', title: 'Security Policy Review', category: 'IT', status: 'Completed', priority: 'High', ownerId: 'u001', createdAt: '2024-03-20', visibility: 'public' },
    { id: 'r008', title: 'Client Onboarding Flow', category: 'Engineering', status: 'In Progress', priority: 'Medium', ownerId: 'u003', createdAt: '2024-04-01', visibility: 'private' },
  ],
};

// ─────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────

// Simulate async processing delay (ms param from request)
const simulateDelay = (ms = 0) =>
  new Promise((resolve) => setTimeout(resolve, Math.min(parseInt(ms) || 0, 5000)));

// Middleware: verify JWT
const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// Middleware: require Admin role
const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'Admin')
    return res.status(403).json({ error: 'Admin access required' });
  next();
};

// Strip password from user object
const safeUser = (u) => {
  const { password, ...rest } = u;
  return rest;
};

// ─────────────────────────────────────────────
// AUTH ROUTES
// ─────────────────────────────────────────────

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  const { userId, password, delay = 0 } = req.body;
  await simulateDelay(delay);

  const user = db.users.find((u) => u.userId === userId);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  if (!user.active) return res.status(403).json({ error: 'Account is disabled' });

  const valid = bcrypt.compareSync(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign(
    { id: user.id, userId: user.userId, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: '2h' }
  );

  res.json({
    token,
    user: safeUser(user),
    message: 'Login successful',
    asyncProcessed: delay > 0,
    processedAfterMs: delay,
  });
});

// POST /api/auth/logout
app.post('/api/auth/logout', authenticate, (req, res) => {
  // JWT is stateless; client drops token
  res.json({ message: 'Logged out successfully' });
});

// ─────────────────────────────────────────────
// USER PROFILE ROUTE
// ─────────────────────────────────────────────

// GET /api/me?delay=<ms>
app.get('/api/me', authenticate, async (req, res) => {
  const { delay = 0 } = req.query;
  await simulateDelay(delay);

  const user = db.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  res.json({
    user: safeUser(user),
    asyncProcessed: parseInt(delay) > 0,
    processedAfterMs: parseInt(delay),
    timestamp: new Date().toISOString(),
  });
});

// ─────────────────────────────────────────────
// RECORDS ROUTES
// ─────────────────────────────────────────────

// GET /api/records?delay=<ms>
// Admin sees all; General User sees own + public
app.get('/api/records', authenticate, async (req, res) => {
  const { delay = 0 } = req.query;
  await simulateDelay(delay);

  let records;
  if (req.user.role === 'Admin') {
    // Admin sees everything with owner details
    records = db.records.map((r) => {
      const owner = db.users.find((u) => u.id === r.ownerId);
      return { ...r, ownerName: owner ? owner.name : 'Unknown' };
    });
  } else {
    // General User: own records + public records
    records = db.records
      .filter((r) => r.ownerId === req.user.id || r.visibility === 'public')
      .map((r) => {
        const owner = db.users.find((u) => u.id === r.ownerId);
        return { ...r, ownerName: owner ? owner.name : 'Unknown' };
      });
  }

  res.json({
    records,
    total: records.length,
    accessLevel: req.user.role,
    asyncProcessed: parseInt(delay) > 0,
    processedAfterMs: parseInt(delay),
    timestamp: new Date().toISOString(),
  });
});

// ─────────────────────────────────────────────
// ADMIN: USER MANAGEMENT ROUTES
// ─────────────────────────────────────────────

// GET /api/admin/users?delay=<ms>
app.get('/api/admin/users', authenticate, requireAdmin, async (req, res) => {
  const { delay = 0 } = req.query;
  await simulateDelay(delay);

  res.json({
    users: db.users.map(safeUser),
    total: db.users.length,
    asyncProcessed: parseInt(delay) > 0,
    processedAfterMs: parseInt(delay),
    timestamp: new Date().toISOString(),
  });
});

// POST /api/admin/users — Create user
app.post('/api/admin/users', authenticate, requireAdmin, async (req, res) => {
  const { userId, password, name, email, role, department, delay = 0 } = req.body;
  await simulateDelay(delay);

  if (!userId || !password || !name || !email || !role)
    return res.status(400).json({ error: 'Missing required fields' });

  if (db.users.find((u) => u.userId === userId))
    return res.status(409).json({ error: 'User ID already exists' });

  if (!['Admin', 'General User'].includes(role))
    return res.status(400).json({ error: 'Role must be Admin or General User' });

  const newUser = {
    id: uuidv4(),
    userId,
    password: bcrypt.hashSync(password, 8),
    name,
    email,
    role,
    department: department || 'General',
    createdAt: new Date().toISOString(),
    active: true,
  };

  db.users.push(newUser);
  res.status(201).json({ user: safeUser(newUser), message: 'User created successfully' });
});

// PUT /api/admin/users/:id — Update user
app.put('/api/admin/users/:id', authenticate, requireAdmin, async (req, res) => {
  const { delay = 0 } = req.body;
  await simulateDelay(delay);

  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });

  const { password, userId, ...updates } = req.body;

  // Prevent changing own role (admin safety)
  if (req.params.id === req.user.id && updates.role && updates.role !== 'Admin')
    return res.status(400).json({ error: 'Cannot demote yourself' });

  if (password) updates.password = bcrypt.hashSync(password, 8);

  db.users[idx] = { ...db.users[idx], ...updates };
  res.json({ user: safeUser(db.users[idx]), message: 'User updated successfully' });
});

// DELETE /api/admin/users/:id — Delete user
app.delete('/api/admin/users/:id', authenticate, requireAdmin, async (req, res) => {
  const { delay = 0 } = req.query;
  await simulateDelay(delay);

  if (req.params.id === req.user.id)
    return res.status(400).json({ error: 'Cannot delete your own account' });

  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });

  db.users.splice(idx, 1);
  res.json({ message: 'User deleted successfully' });
});

// PATCH /api/admin/users/:id/toggle — Toggle active status
app.patch('/api/admin/users/:id/toggle', authenticate, requireAdmin, async (req, res) => {
  const { delay = 0 } = req.body;
  await simulateDelay(delay);

  const user = db.users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (req.params.id === req.user.id)
    return res.status(400).json({ error: 'Cannot toggle your own account' });

  user.active = !user.active;
  res.json({ user: safeUser(user), message: `User ${user.active ? 'activated' : 'deactivated'}` });
});

// ─────────────────────────────────────────────
// HEALTH CHECK
// ─────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`\n🚀 API Server running at http://localhost:${PORT}`);
  console.log('─────────────────────────────────────────');
  console.log('Default credentials:');
  console.log('  Admin    → userId: admin     | password: admin123');
  console.log('  General  → userId: jdoe      | password: pass123');
  console.log('  General  → userId: asmith    | password: pass123');
  console.log('─────────────────────────────────────────\n');
});
