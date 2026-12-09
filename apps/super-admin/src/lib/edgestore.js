"use client";
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useEdgeStore = exports.EdgeStoreProvider = void 0;
const route_1 = require("@/app/api/edgestore/[...edgestore]/route");
const react_1 = require("@edgestore/react");
const { EdgeStoreProvider, useEdgeStore } = (0, react_1.createEdgeStoreProvider)();
exports.EdgeStoreProvider = EdgeStoreProvider;
exports.useEdgeStore = useEdgeStore;
//# sourceMappingURL=edgestore.js.map