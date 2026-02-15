/**
 * Calculate the number of days between two dates (inclusive).
 * @param {Date|string} startDate
 * @param {Date|string} endDate
 * @returns {number}
 */
export function calcDays(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Reset time portion to avoid timezone issues
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 for inclusive

    return diffDays;
}
