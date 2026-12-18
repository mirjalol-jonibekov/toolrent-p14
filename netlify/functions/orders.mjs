import { randomUUID } from "node:crypto";
import { json, readBody, PRODUCT_PRICES, readProductsInfo, updateProductsInfo } from "../../lib/netlify-utils.mjs";

export default async (request) => {
  if (request.method === "POST") {
    try {
      const body = await readBody(request);
      const name = String(body.name || "").trim();
      const phone = String(body.phone || "").trim();
      const date = String(body.date || "").trim();
      const days = Number(body.days);
      const note = String(body.note || "").trim().slice(0, 500);

      if (name.length < 3 || phone.length < 9 || !date || !Number.isInteger(days) || days < 1 || days > 90) {
        return json({ error: "Buyurtma ma’lumotlarini to‘liq va to‘g‘ri kiriting." }, 400);
      }
      if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 20) {
        return json({ error: "Kamida bitta uskuna tanlang." }, 400);
      }

      const normalized = [];
      let total = 0;
      for (const item of body.items) {
        const product = PRODUCT_PRICES[Number(item.id)];
        const qty = Number(item.qty);
        if (!product || !Number.isInteger(qty) || qty < 1 || qty > 10) {
          return json({ error: "Tanlangan uskuna ma’lumotlari noto‘g‘ri." }, 400);
        }
        normalized.push({ id: Number(item.id), name: product.name, qty, dailyPrice: product.price });
        total += product.price * qty * days;
      }

      const order = {
        id: `TR-${Date.now().toString().slice(-7)}-${randomUUID().slice(0, 5).toUpperCase()}`,
        name: name.slice(0, 100),
        phone: phone.slice(0, 30),
        date,
        days,
        total,
        items: normalized,
        note,
        status: "Kutilmoqda",
        createdAt: new Date().toISOString()
      };

      await updateProductsInfo(orders => {
        orders.unshift(order);
        return order.id;
      });

      return json({ ok: true, order: { id: order.id, status: order.status, total } }, 201);
    } catch (error) {
      console.error("Order save error:", error);
      return json({ error: error.message || "Buyurtmani products_info.json fayliga saqlashda xatolik." }, 500);
    }
  }

  if (request.method === "GET") {
    try {
      const ids = new URL(request.url).searchParams.getAll("id").slice(0, 10);
      const snapshot = await readProductsInfo();
      const orders = snapshot?.data?.orders || [];
      const results = orders
        .filter(order => ids.includes(order.id))
        .map(order => ({ id: order.id, status: order.status, date: order.date }));
      return json({ orders: results });
    } catch (error) {
      console.error("Order status read error:", error);
      return json({ error: "Buyurtma holatini o‘qib bo‘lmadi." }, 500);
    }
  }

  return json({ error: "Method not allowed" }, 405);
};
