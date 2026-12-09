import React from "react";
export type EdgeStoreBucket = "tenantLogos" | "staffAvatars" | "menuImages";
interface ImageUploadFieldProps {
    bucket: EdgeStoreBucket;
    value: string;
    onChange: (url: string) => void;
    label?: string;
    helperText?: string;
}
export declare function ImageUploadField({ bucket, value, onChange, label, helperText, }: ImageUploadFieldProps): React.JSX.Element;
export {};
//# sourceMappingURL=ImageUploadField.d.ts.map