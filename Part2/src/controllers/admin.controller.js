import * as adminService from '../services/admin.service.js';

/**
 * GET /api/admin/leave-requests
 * Get all PENDING leave requests (Manager only).
 */
export async function getAllPending(req, res) {
    try {
        const requests = await adminService.getAllPendingRequests();
        return res.json({ data: requests });
    } catch (error) {
        return res.status(500).json({ error: 'Internal server error' });
    }
}

/**
 * PATCH /api/admin/leave-requests/:id
 * Approve or reject a leave request (Manager only).
 */
export async function updateStatus(req, res) {
    try {
        const requestId = parseInt(req.params.id, 10);
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({ error: 'status is required (APPROVED or REJECTED)' });
        }

        const updatedRequest = await adminService.updateRequestStatus(requestId, status);

        return res.json({
            message: `Leave request ${status.toLowerCase()} successfully`,
            data: updatedRequest,
        });
    } catch (error) {
        const statusCode = error.status || 500;
        return res.status(statusCode).json({
            error: error.message || 'Internal server error',
        });
    }
}
