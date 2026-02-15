import { Router } from 'express';
import { requireRole } from '../middleware/auth.js';
import { getAllPending, updateStatus } from '../controllers/admin.controller.js';

const router = Router();

// All admin routes require MANAGER role
router.use(requireRole('MANAGER'));

// GET /api/admin/leave-requests — Get all pending leave requests
router.get('/leave-requests', getAllPending);

// PATCH /api/admin/leave-requests/:id — Approve or reject a leave request
router.patch('/leave-requests/:id', updateStatus);

export default router;
