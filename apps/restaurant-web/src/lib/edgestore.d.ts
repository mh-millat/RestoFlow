declare const EdgeStoreProvider: ({ children, basePath, }: {
    children: import("react").ReactNode;
    basePath?: string;
}) => import("react").JSX.Element, useEdgeStore: () => {
    edgestore: import("../../../../node_modules/@edgestore/react/dist/createNextProxy.js", { with: { "resolution-mode": "import" } }).BucketFunctions<EdgeStoreRouter>;
    reset: () => Promise<void>;
    state: import("@edgestore/react", { with: { "resolution-mode": "import" } }).EdgeStoreProviderState;
};
export { EdgeStoreProvider, useEdgeStore };
//# sourceMappingURL=edgestore.d.ts.map