import express from 'express';
import cors from 'cors';
import { authenticate } from './middleware/auth.js';

// Import routes
import leaveRequestRoutes from './routes/leaveRequest.routes.js';
import leaveBalanceRoutes from './routes/leaveBalance.routes.js';
import adminRoutes from './routes/admin.routes.js';

const app = express();

// --- Middleware ---
app.use(cors());
app.use(express.json());

// --- Health Check ---
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// --- Authenticated Routes ---
app.use('/api/leave-requests', authenticate, leaveRequestRoutes);
app.use('/api/leave-balances', authenticate, leaveBalanceRoutes);
app.use('/api/admin', authenticate, adminRoutes);

// --- 404 Handler ---
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// --- Error Handler ---
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

export default app;
