import * as leaveBalanceService from '../services/leaveBalance.service.js';

/**
 * GET /api/leave-balances/me
 * Get leave balances for the authenticated user.
 */
export async function getMyBalances(req, res) {
    try {
        const balances = await leaveBalanceService.getBalancesByUser(req.user.id);
        return res.json({ data: balances });
    } catch (error) {
        return res.status(500).json({ error: 'Internal server error' });
    }
}
