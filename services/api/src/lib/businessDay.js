"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDhakaBusinessDate = getDhakaBusinessDate;
exports.getDhakaBusinessDayWindow = getDhakaBusinessDayWindow;
exports.getDhakaPeriodWindow = getDhakaPeriodWindow;
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
/**
 * Returns the YYYY-MM-DD business date string in Asia/Dhaka for a given Date
 * and cutoffHour (e.g. 4 means 00:00-03:59 AM belongs to the previous day).
 */
function getDhakaBusinessDate(date, cutoffHour = 4) {
    const shifted = new Date(date.getTime() + DHAKA_OFFSET_MS - cutoffHour * 60 * 60 * 1000);
    return shifted.toISOString().slice(0, 10);
}
/**
 * Returns the UTC [start, end) window for a given YYYY-MM-DD Dhaka business date.
 */
function getDhakaBusinessDayWindow(businessDate, cutoffHour = 4) {
    const [year, month, day] = businessDate.split("-").map(Number);
    const startUtcMs = Date.UTC(year, month - 1, day, cutoffHour, 0, 0, 0) - DHAKA_OFFSET_MS;
    const endUtcMs = startUtcMs + 24 * 60 * 60 * 1000;
    return {
        start: new Date(startUtcMs),
        end: new Date(endUtcMs),
    };
}
/**
 * Computes the UTC [start, end) window for a day, 7-day week, or full calendar month
 * in Asia/Dhaka aligned to the tenant's business-day cutoffHour.
 */
function getDhakaPeriodWindow(businessDate, period, cutoffHour = 4) {
    const [year, month, day] = businessDate.split("-").map(Number);
    if (period === "day") {
        return getDhakaBusinessDayWindow(businessDate, cutoffHour);
    }
    if (period === "week") {
        const endUtcMs = Date.UTC(year, month - 1, day + 1, cutoffHour, 0, 0, 0) -
            DHAKA_OFFSET_MS;
        const startUtcMs = endUtcMs - 7 * 24 * 60 * 60 * 1000;
        return {
            start: new Date(startUtcMs),
            end: new Date(endUtcMs),
        };
    }
    // month: full calendar month aligned to cutoffHour
    const startUtcMs = Date.UTC(year, month - 1, 1, cutoffHour, 0, 0, 0) - DHAKA_OFFSET_MS;
    const endUtcMs = Date.UTC(year, month, 1, cutoffHour, 0, 0, 0) - DHAKA_OFFSET_MS;
    return {
        start: new Date(startUtcMs),
        end: new Date(endUtcMs),
    };
}
//# sourceMappingURL=businessDay.js.map