import * as leaveRequestService from '../services/leaveRequest.service.js';

/**
 * POST /api/leave-requests
 * Submit a new leave request.
 */
export async function submitLeave(req, res) {
    try {
        const { leaveTypeId, startDate, endDate, reason } = req.body;

        if (!leaveTypeId || !startDate || !endDate) {
            return res.status(400).json({
                error: 'leaveTypeId, startDate, and endDate are required',
            });
        }

        const leaveRequest = await leaveRequestService.submitLeave({
            userId: req.user.id,
            leaveTypeId: parseInt(leaveTypeId, 10),
            startDate,
            endDate,
            reason,
        });

        return res.status(201).json({
            message: 'Leave request submitted successfully',
            data: leaveRequest,
        });
    } catch (error) {
        const status = error.status || 500;
        return res.status(status).json({
            error: error.message || 'Internal server error',
            ...(error.conflictWith && { conflictWith: error.conflictWith }),
        });
    }
}

/**
 * GET /api/leave-requests/me
 * Get leave requests for the authenticated user.
 */
export async function getMyLeaves(req, res) {
    try {
        const leaves = await leaveRequestService.getLeavesByUser(req.user.id);
        return res.json({ data: leaves });
    } catch (error) {
        return res.status(500).json({ error: 'Internal server error' });
    }
}
