"use client";

import { useLanguage } from "@/components/LanguageContext";

type OrderItem = { id: string; name: string; quantity: number; price: number };
type Order = {
  id: string;
  total: number;
  status: string;
  deliveryMethod: string;
  deliveryFee: number;
  customerAddress?: string | null;
  createdAt: string;
  items: OrderItem[];
};

export default function OrdersContent({ orders }: { orders: Order[] }) {
  const { t, lang } = useLanguage();

  const statusKey: Record<string, string> = {
    PENDING: "order_status_pending",
    PAID: "order_status_paid",
    CANCELLED: "order_status_cancelled",
    OUT_FOR_DELIVERY: "order_status_out_for_delivery",
    FULFILLED: "order_status_fulfilled",
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-6">
      <h1 className="font-display text-2xl mb-6">{t("orders_title")}</h1>
      {orders.length === 0 ? (
        <p className="text-charcoal/60">{t("orders_empty")}</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl p-5 border border-black/5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-charcoal/60">
                  {new Date(order.createdAt).toLocaleString(lang === "bg" ? "bg-BG" : "en-US")}
                </span>
                <span className="text-xs font-medium bg-olive/10 text-olive px-2 py-1 rounded-full">
                  {t((statusKey[order.status] || "order_status_pending") as any)}
                </span>
              </div>
              <p className="text-sm text-charcoal/60 mb-2">
                {order.deliveryMethod === "COURIER"
                  ? `${t("courier")} — ${order.customerAddress || ""}`
                  : t("pickup")}
              </p>
              <ul className="text-sm space-y-1 mb-2">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.quantity} × {item.name} — {(item.price * item.quantity).toFixed(2)} лв.
                  </li>
                ))}
              </ul>
              <p className="font-semibold text-terracottaDark">
                {t("total")}: {order.total.toFixed(2)} лв.
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
