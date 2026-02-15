import prisma from '../utils/prisma.js';
import { calcDays } from '../utils/calcDays.js';

/**
 * Get all PENDING leave requests (for Manager view).
 */
export async function getAllPendingRequests() {
    return prisma.leaveRequest.findMany({
        where: { status: 'PENDING' },
        include: {
            user: { select: { id: true, name: true, email: true } },
            leaveType: true,
        },
        orderBy: { createdAt: 'asc' },
    });
}

/**
 * Approve or reject a leave request.
 * Business rules:
 * - Only PENDING requests can be updated
 * - APPROVED: deduct used_days and remaining_days in LeaveBalance (transactional)
 * - REJECTED: update status only, no balance change
 */
export async function updateRequestStatus(requestId, newStatus) {
    // Validate status
    if (!['APPROVED', 'REJECTED'].includes(newStatus)) {
        throw { status: 400, message: 'Status must be APPROVED or REJECTED' };
    }

    // Find the request
    const request = await prisma.leaveRequest.findUnique({
        where: { id: requestId },
        include: { leaveType: true },
    });

    if (!request) {
        throw { status: 404, message: 'Leave request not found' };
    }

    if (request.status !== 'PENDING') {
        throw { status: 400, message: `Cannot update a request with status: ${request.status}` };
    }

    // If REJECTED, just update status
    if (newStatus === 'REJECTED') {
        return prisma.leaveRequest.update({
            where: { id: requestId },
            data: { status: 'REJECTED' },
            include: {
                user: { select: { id: true, name: true, email: true } },
                leaveType: true,
            },
        });
    }

    // If APPROVED, use a transaction to update balance and request atomically
    const requestedDays = calcDays(request.startDate, request.endDate);

    const result = await prisma.$transaction(async (tx) => {
        // Check current balance
        const balance = await tx.leaveBalance.findUnique({
            where: {
                userId_leaveTypeId: {
                    userId: request.userId,
                    leaveTypeId: request.leaveTypeId,
                },
            },
        });

        if (!balance) {
            throw { status: 404, message: 'Leave balance not found' };
        }

        if (requestedDays > balance.remainingDays) {
            throw {
                status: 400,
                message: `Insufficient leave balance. Requested: ${requestedDays} days, Remaining: ${balance.remainingDays} days`,
            };
        }

        // Deduct balance
        await tx.leaveBalance.update({
            where: {
                userId_leaveTypeId: {
                    userId: request.userId,
                    leaveTypeId: request.leaveTypeId,
                },
            },
            data: {
                usedDays: { increment: requestedDays },
                remainingDays: { decrement: requestedDays },
            },
        });

        // Update request status
        const updatedRequest = await tx.leaveRequest.update({
            where: { id: requestId },
            data: { status: 'APPROVED' },
            include: {
                user: { select: { id: true, name: true, email: true } },
                leaveType: true,
            },
        });

        return updatedRequest;
    });

    return result;
}
