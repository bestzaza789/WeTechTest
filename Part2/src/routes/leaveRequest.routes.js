import { Router } from 'express';
import { submitLeave, getMyLeaves } from '../controllers/leaveRequest.controller.js';

const router = Router();

// POST /api/leave-requests — Submit a new leave request
router.post('/', submitLeave);

// GET /api/leave-requests/me — Get own leave requests
router.get('/me', getMyLeaves);

export default router;
