import { Router } from 'express';
import { getMyBalances } from '../controllers/leaveBalance.controller.js';

const router = Router();

// GET /api/leave-balances/me — Get own leave balances
router.get('/me', getMyBalances);

export default router;
