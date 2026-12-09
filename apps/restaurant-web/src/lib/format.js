"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatBDT = formatBDT;
exports.formatDhakaDateTime = formatDhakaDateTime;
/**
 * Formats a number in Bangladeshi Taka (৳) with comma separators.
 * Shows 2 decimal places when fractional, otherwise integer format.
 */
function formatBDT(amount) {
    const hasDecimals = Math.abs(amount % 1) > 0.001;
    const formatted = new Intl.NumberFormat("en-US", {
        minimumFractionDigits: hasDecimals ? 2 : 0,
        maximumFractionDigits: 2,
    }).format(amount);
    return `৳${formatted}`;
}
function formatDhakaDateTime(iso) {
    const d = typeof iso === "string" ? new Date(iso) : iso;
    return new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Dhaka",
        month: "short",
        day: "2-digit",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    }).format(d);
}
//# sourceMappingURL=format.js.map