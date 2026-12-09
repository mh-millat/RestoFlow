import React from "react";
export interface TableRecord {
    id: string;
    branchId: string;
    code: string;
    capacity: number;
    liveStatus: "AVAILABLE" | "BOOKED" | "SEATED";
    activeBooking?: BookingRecord | null;
}
export interface BookingRecord {
    id: string;
    branchId: string;
    tableId: string;
    customerName: string;
    customerPhone: string;
    startAt: string;
    endAt: string;
    feeAmount: number | null;
    feeType: "ADVANCE" | "CHARGE" | null;
    status: "BOOKED" | "SEATED" | "COMPLETED" | "CANCELLED";
    table?: {
        id: string;
        code: string;
        capacity: number;
    };
}
export declare function TablesBookingsView(): React.JSX.Element;
//# sourceMappingURL=TablesBookingsView.d.ts.map