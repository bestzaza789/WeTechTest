import prisma from '../utils/prisma.js';

/**
 * Get leave balances for a specific user.
 */
export async function getBalancesByUser(userId) {
    return prisma.leaveBalance.findMany({
        where: { userId },
        include: { leaveType: true },
    });
}
