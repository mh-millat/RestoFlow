export declare class AppError extends Error {
    readonly statusCode: number;
    readonly code: string;
    readonly details?: unknown;
    constructor(statusCode: number, message: string, code?: string, details?: unknown);
}
export declare const badRequest: (message: string, details?: unknown) => AppError;
export declare const unauthorized: (message?: string) => AppError;
export declare const forbidden: (message?: string) => AppError;
export declare const notFound: (message?: string) => AppError;
export declare const conflict: (message: string, details?: unknown) => AppError;
//# sourceMappingURL=errors.d.ts.map