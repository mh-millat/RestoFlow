"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.POST = exports.GET = void 0;
const server_1 = require("@edgestore/server");
const app_1 = require("@edgestore/server/adapters/next/app");
if (!process.env.EDGE_STORE_ACCESS_KEY && process.env.EDGESTORE_ACCESS_KEY) {
    process.env.EDGE_STORE_ACCESS_KEY = process.env.EDGESTORE_ACCESS_KEY;
}
if (!process.env.EDGE_STORE_SECRET_KEY && process.env.EDGESTORE_SECRET_KEY) {
    process.env.EDGE_STORE_SECRET_KEY = process.env.EDGESTORE_SECRET_KEY;
}
const es = server_1.initEdgeStore.create();
const edgeStoreRouter = es.router({
    tenantLogos: es.imageBucket({
        maxSize: 1024 * 1024 * 4, // 4MB
    }),
    staffAvatars: es.imageBucket({
        maxSize: 1024 * 1024 * 4,
    }),
    menuImages: es.imageBucket({
        maxSize: 1024 * 1024 * 4,
    }),
});
const handler = (0, app_1.createEdgeStoreNextHandler)({
    router: edgeStoreRouter,
});
exports.GET = handler;
exports.POST = handler;
//# sourceMappingURL=route.js.map