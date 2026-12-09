/**
 * Returns the YYYY-MM-DD business date string in Asia/Dhaka for a given Date
 * and cutoffHour (e.g. 4 means 00:00-03:59 AM belongs to the previous day).
 */
export declare function getDhakaBusinessDate(date: Date, cutoffHour?: number): string;
/**
 * Returns the UTC [start, end) window for a given YYYY-MM-DD Dhaka business date.
 */
export declare function getDhakaBusinessDayWindow(businessDate: string, cutoffHour?: number): {
    start: Date;
    end: Date;
};
/**
 * Computes the UTC [start, end) window for a day, 7-day week, or full calendar month
 * in Asia/Dhaka aligned to the tenant's business-day cutoffHour.
 */
export declare function getDhakaPeriodWindow(businessDate: string, period: "day" | "week" | "month", cutoffHour?: number): {
    start: Date;
    end: Date;
};
//# sourceMappingURL=businessDay.d.ts.map