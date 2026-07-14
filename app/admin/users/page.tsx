"use client";

import { useEffect, useState } from "react";

type UserRow = {
  id: string;
  name?: string | null;
  email: string;
  role: string;
  createdAt: string;
};

const roleLabels: Record<string, string> = {
  CUSTOMER: "Клиент",
  STAFF: "Персонал / куриер",
  ADMIN: "Администратор",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);

  async function load() {
    const res = await fetch("/api/admin/users");
    setUsers(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function changeRole(id: string, role: string) {
    await fetch(`/api/admin/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    load();
  }

  return (
    <div className="max-w-3xl mx-auto py-12 px-6">
      <h1 className="font-display text-2xl mb-6">Потребители и роли</h1>
      <p className="text-sm text-charcoal/60 mb-6">
        Направете потребител "Персонал / куриер", за да може да обработва поръчки
        и да бъде възлаган за доставки в раздел "Поръчки за обработка".
      </p>
      <div className="space-y-3">
        {users.map((u) => (
          <div
            key={u.id}
            className="bg-white rounded-xl p-4 border border-black/5 flex items-center justify-between"
          >
            <div>
              <p className="font-medium">{u.name || "—"}</p>
              <p className="text-sm text-charcoal/60">{u.email}</p>
            </div>
            <select
              value={u.role}
              onChange={(e) => changeRole(u.id, e.target.value)}
              className="border rounded-lg px-2 py-1 text-sm"
            >
              {Object.entries(roleLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
