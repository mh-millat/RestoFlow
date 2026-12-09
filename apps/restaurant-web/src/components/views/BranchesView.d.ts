import React from "react";
export interface BranchRecord {
    id: string;
    tenantId: string;
    name: string;
    address: string | null;
    phone: string | null;
    isArchived: boolean;
    createdAt: string;
}
export declare function BranchesView(): React.JSX.Element;
//# sourceMappingURL=BranchesView.d.ts.map