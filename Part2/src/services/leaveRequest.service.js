import prisma from '../utils/prisma.js';
import { calcDays } from '../utils/calcDays.js';

/**
 * Submit a new leave request.
 * Business rules:
 * 1. Date range must not overlap with existing non-REJECTED requests
 * 2. Requested days must not exceed remaining balance
 */
export async function submitLeave({ userId, leaveTypeId, startDate, endDate, reason }) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Validate date range
    if (start > end) {
        throw { status: 400, message: 'start_date must be before or equal to end_date' };
    }

    const requestedDays = calcDays(start, end);

    // 1. Check for overlapping leave requests (non-REJECTED)
    const overlapping = await prisma.leaveRequest.findFirst({
        where: {
            userId,
            status: { not: 'REJECTED' },
            startDate: { lte: end },
            endDate: { gte: start },
        },
    });

    if (overlapping) {
        throw {
            status: 409,
            message: 'Leave request overlaps with an existing request',
            conflictWith: {
                id: overlapping.id,
                startDate: overlapping.startDate,
                endDate: overlapping.endDate,
                status: overlapping.status,
            },
        };
    }

    // 2. Check remaining balance
    const balance = await prisma.leaveBalance.findUnique({
        where: {
            userId_leaveTypeId: { userId, leaveTypeId },
        },
    });

    if (!balance) {
        throw { status: 404, message: 'Leave balance not found for this leave type' };
    }

    if (requestedDays > balance.remainingDays) {
        throw {
            status: 400,
            message: `Insufficient leave balance. Requested: ${requestedDays} days, Remaining: ${balance.remainingDays} days`,
        };
    }

    // 3. Create the leave request
    const leaveRequest = await prisma.leaveRequest.create({
        data: {
            userId,
            leaveTypeId,
            startDate: start,
            endDate: end,
            reason: reason || null,
            status: 'PENDING',
        },
        include: {
            leaveType: true,
        },
    });

    return leaveRequest;
}

/**
 * Get all leave requests for a specific user.
 */
export async function getLeavesByUser(userId) {
    return prisma.leaveRequest.findMany({
        where: { userId },
        include: { leaveType: true },
        orderBy: { createdAt: 'desc' },
    });
}
