import { randomBytes, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });

export async function readBody(request) {
  try { return await request.json(); }
  catch { throw new Error("So‘rov JSON formatida emas."); }
}

export function getOrdersStore() {
  return getStore("toolrent-orders");
}

function getSessionsStore() {
  return getStore("toolrent-admin-sessions");
}

export function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function createAdminSession() {
  const token = randomBytes(32).toString("hex");
  const expiresAt = Date.now() + 8 * 60 * 60 * 1000;
  await getSessionsStore().setJSON(`sessions/${token}`, { expiresAt });
  return { token, expiresAt };
}

export async function isAdmin(request) {
  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!/^[a-f0-9]{64}$/.test(token)) return false;
  const session = await getSessionsStore().get(`sessions/${token}`, { type: "json" });
  if (!session || Number(session.expiresAt) <= Date.now()) return false;
  return true;
}

export async function destroyAdminSession(request) {
  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (/^[a-f0-9]{64}$/.test(token)) {
    await getSessionsStore().delete(`sessions/${token}`);
  }
}


const ORDERS_FILE_KEY = "products_info.json";

export async function readProductsInfo() {
  const store = getOrdersStore();
  const current = await store.getWithMetadata(ORDERS_FILE_KEY, {
    type: "json",
    consistency: "strong"
  });
  if (current?.data) return current;

  // One-time migration from the earlier per-order keys, if any were written.
  const legacy = await store.list({ prefix: "orders/" });
  const imported = await Promise.all((legacy.blobs || []).map(async item =>
    store.get(item.key, { type: "json", consistency: "strong" })
  ));
  const data = {
    version: 1,
    orders: imported.filter(Boolean),
    updatedAt: new Date().toISOString()
  };

  const created = await store.setJSON(ORDERS_FILE_KEY, data, { onlyIfNew: true });
  if (created.modified) {
    return { data, etag: created.etag };
  }
  return await store.getWithMetadata(ORDERS_FILE_KEY, {
    type: "json",
    consistency: "strong"
  });
}

export async function updateProductsInfo(mutator) {
  const store = getOrdersStore();

  // Optimistic concurrency prevents two close-together updates overwriting each other.
  for (let attempt = 0; attempt < 12; attempt++) {
    const snapshot = await readProductsInfo();
    const currentData = snapshot?.data || { version: 1, orders: [] };
    const nextData = {
      ...currentData,
      orders: Array.isArray(currentData.orders) ? currentData.orders.map(order => ({ ...order })) : [],
      updatedAt: new Date().toISOString()
    };

    const mutationResult = mutator(nextData.orders);
    const writeOptions = snapshot?.etag
      ? { onlyIfMatch: snapshot.etag }
      : { onlyIfNew: true };

    const saved = await store.setJSON(ORDERS_FILE_KEY, nextData, writeOptions);
    if (saved.modified) return { data: nextData, result: mutationResult };
  }

  throw new Error("Buyurtmalar fayli tez-tez yangilanmoqda. Iltimos, qayta urinib ko‘ring.");
}

export const PRODUCT_PRICES = {
  1: { name: "Makita drel HP1630", price: 45000 },
  2: { name: "Bosch perforator GBH", price: 65000 },
  3: { name: "Bolgarka 125 mm", price: 35000 },
  4: { name: "Beton aralashtirgich", price: 120000 },
  5: { name: "Benzin generator 3 kW", price: 150000 },
  6: { name: "Payvandlash apparati", price: 90000 },
  7: { name: "Lazerli nivelir", price: 55000 },
  8: { name: "Shtroborez", price: 85000 },
  9: { name: "Suv nasosi", price: 70000 }
};
