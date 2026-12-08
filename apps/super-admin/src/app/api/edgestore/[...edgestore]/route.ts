import { initEdgeStore } from "@edgestore/server";
import { createEdgeStoreNextHandler } from "@edgestore/server/adapters/next/app";

if (!process.env.EDGE_STORE_ACCESS_KEY && process.env.EDGESTORE_ACCESS_KEY) {
  process.env.EDGE_STORE_ACCESS_KEY = process.env.EDGESTORE_ACCESS_KEY;
}
if (!process.env.EDGE_STORE_SECRET_KEY && process.env.EDGESTORE_SECRET_KEY) {
  process.env.EDGE_STORE_SECRET_KEY = process.env.EDGESTORE_SECRET_KEY;
}

const es = initEdgeStore.create();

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

const handler = createEdgeStoreNextHandler({
  router: edgeStoreRouter,
});

export { handler as GET, handler as POST };
export type EdgeStoreRouter = typeof edgeStoreRouter;
