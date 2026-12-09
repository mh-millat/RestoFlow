export declare const SUPER_ADMIN_TOKEN_KEY = "restoflow_super_admin_token";
export declare function getStoredToken(): string | null;
export declare function setStoredToken(token: string): void;
export declare function clearStoredToken(): void;
export declare function apiRequest<T>(path: string, options?: RequestInit): Promise<T>;
//# sourceMappingURL=api.d.ts.map