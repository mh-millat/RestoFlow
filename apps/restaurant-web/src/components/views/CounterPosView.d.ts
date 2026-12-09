import React from "react";
type PaymentMethodKey = "CASH" | "BKASH" | "NAGAD" | "CARD";
export interface OrderRecord {
    id: string;
    branchId: string;
    tableId: string | null;
    bookingId: string | null;
    handledByName: string;
    receiptNumber: string;
    customerPhone: string | null;
    items: {
        menuItemId: string;
        name: string;
        unitPrice: number;
        quantity: number;
        lineTotal: number;
    }[];
    foodTotal: number;
    advanceCredited: number;
    netPayable: number;
    payments: {
        method: PaymentMethodKey;
        amount: number;
    }[];
    status: "PAID" | "VOIDED" | "REFUNDED";
    voidOrRefundReason: string | null;
    createdAt: string;
    branch?: {
        id: string;
        name: string;
        address: string | null;
        phone: string | null;
    };
    table?: {
        id: string;
        code: string;
    } | null;
}
export declare function CounterPosView(): React.JSX.Element;
export {};
//# sourceMappingURL=CounterPosView.d.ts.map