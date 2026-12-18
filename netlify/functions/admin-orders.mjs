import { isAdmin, json, readBody, readProductsInfo, updateProductsInfo } from "../../lib/netlify-utils.mjs";

export default async (request) => {
  if (!(await isAdmin(request))) return json({ error: "Admin sifatida qayta tizimga kiring." }, 401);

  if (request.method === "GET") {
    try {
      const snapshot = await readProductsInfo();
      const orders = snapshot?.data?.orders || [];
      orders.sort((a, b) => String(b?.createdAt || "").localeCompare(String(a?.createdAt || "")));
      return json({
        orders,
        storage: "products_info.json",
        count: orders.length
      });
    } catch (error) {
      console.error("Admin orders read error:", error);
      return json({ error: error.message || "products_info.json faylini o‘qib bo‘lmadi." }, 500);
    }
  }

  if (request.method === "PATCH") {
    try {
      const body = await readBody(request);
      const id = String(body.id || "");
      const status = String(body.status || "");
      if (!/^TR-[A-Z0-9-]{5,40}$/.test(id) || !["Tasdiqlandi", "Rad etildi"].includes(status)) {
        return json({ error: "Buyurtma yoki holat noto‘g‘ri." }, 400);
      }

      let updatedOrder = null;
      await updateProductsInfo(orders => {
        const order = orders.find(item => item.id === id);
        if (!order) throw new Error("Buyurtma products_info.json ichidan topilmadi.");
        order.status = status;
        order.updatedAt = new Date().toISOString();
        updatedOrder = order;
      });

      return json({ ok: true, order: updatedOrder, storage: "products_info.json" });
    } catch (error) {
      console.error("Admin order update error:", error);
      return json({ error: error.message || "Buyurtma holatini saqlab bo‘lmadi." }, 500);
    }
  }

  return json({ error: "Method not allowed" }, 405);
};
