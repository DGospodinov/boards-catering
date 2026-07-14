"use client";

import { useEffect, useState } from "react";

type Order = {
  id: string;
  total: number;
  status: string;
  customerName?: string | null;
  customerPhone?: string | null;
  customerAddress?: string | null;
  deliveryMethod: string;
  deliveryFee: number;
  courierId?: string | null;
  notes?: string | null;
  createdAt: string;
  user: { name?: string | null; email: string };
  items: { id: string; name: string; quantity: number; price: number }[];
};

type StaffUser = { id: string; name?: string | null; email: string; role: string };

const statusLabels: Record<string, string> = {
  PENDING: "Изчаква плащане",
  PAID: "Платена — за обработка",
  OUT_FOR_DELIVERY: "На път с куриер",
  FULFILLED: "Изпълнена",
  CANCELLED: "Отказана",
};

export default function StaffPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);

  async function load() {
    const [ordersRes, usersRes] = await Promise.all([
      fetch("/api/staff/orders"),
      fetch("/api/admin/users").catch(() => null),
    ]);
    setOrders(await ordersRes.json());
    if (usersRes && usersRes.ok) {
      const users: StaffUser[] = await usersRes.json();
      setStaff(users.filter((u) => u.role === "STAFF" || u.role === "ADMIN"));
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function updateOrder(id: string, data: any) {
    await fetch(`/api/staff/orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    load();
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <h1 className="font-display text-2xl mb-6">Поръчки за обработка</h1>
      {orders.length === 0 ? (
        <p className="text-charcoal/60">Няма поръчки за обработка в момента.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl p-5 border border-black/5">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">#{order.id.slice(-6)}</span>
                <span className="text-xs font-medium bg-olive/10 text-olive px-2 py-1 rounded-full">
                  {statusLabels[order.status] || order.status}
                </span>
              </div>
              <p className="text-sm text-charcoal/70">
                {order.customerName || order.user.name || order.user.email} ·{" "}
                {order.customerPhone || "без телефон"}
              </p>
              <p className="text-sm text-charcoal/70 mb-2">
                {order.deliveryMethod === "COURIER"
                  ? `С куриер → ${order.customerAddress || "—"}`
                  : "Взимане от място"}
              </p>
              <ul className="text-sm mb-3">
                {order.items.map((it) => (
                  <li key={it.id}>
                    {it.quantity} × {it.name}
                  </li>
                ))}
              </ul>
              <p className="font-semibold text-terracottaDark mb-3">
                Общо: {order.total.toFixed(2)} лв.
              </p>

              <div className="flex flex-wrap gap-3 items-center">
                <select
                  value={order.status}
                  onChange={(e) => updateOrder(order.id, { status: e.target.value })}
                  className="border rounded-lg px-2 py-1 text-sm"
                >
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>

                {order.deliveryMethod === "COURIER" && (
                  <select
                    value={order.courierId || ""}
                    onChange={(e) => updateOrder(order.id, { courierId: e.target.value || null })}
                    className="border rounded-lg px-2 py-1 text-sm"
                  >
                    <option value="">Без възложен куриер</option>
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name || s.email}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
