"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl?: string | null;
  category?: string | null;
  available: boolean;
};

const emptyForm = {
  name: "",
  description: "",
  price: "",
  imageUrl: "",
  category: "",
  available: true,
};

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<any>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadProducts() {
    const res = await fetch("/api/products");
    setProducts(await res.json());
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const url = editingId ? `/api/products/${editingId}` : "/api/products";
    const method = editingId ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setForm(emptyForm);
    setEditingId(null);
    setLoading(false);
    loadProducts();
  }

  function handleEdit(p: Product) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description,
      price: p.price.toString(),
      imageUrl: p.imageUrl || "",
      category: p.category || "",
      available: p.available,
    });
  }

  async function handleDelete(id: string) {
    if (!confirm("Сигурни ли сте, че искате да изтриете продукта?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    loadProducts();
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl">Управление на продукти</h1>
        <Link href="/admin/users" className="text-terracotta underline text-sm">
          Потребители и роли →
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl p-5 border border-black/5 space-y-3 mb-8"
      >
        <h2 className="font-medium">{editingId ? "Редакция на продукт" : "Нов продукт"}</h2>
        <input
          placeholder="Име"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border rounded-lg px-3 py-2"
        />
        <textarea
          placeholder="Описание"
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full border rounded-lg px-3 py-2"
        />
        <div className="flex gap-3">
          <input
            type="number"
            step="0.01"
            placeholder="Цена (лв.)"
            required
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="w-full border rounded-lg px-3 py-2"
          />
          <input
            placeholder="Категория"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>
        <input
          placeholder="URL на снимка (по избор)"
          value={form.imageUrl}
          onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          className="w-full border rounded-lg px-3 py-2"
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.available}
            onChange={(e) => setForm({ ...form, available: e.target.checked })}
          />
          Наличен за поръчка
        </label>
        <div className="flex gap-3">
          <button
            disabled={loading}
            className="bg-terracotta text-white px-4 py-2 rounded-lg hover:bg-terracottaDark transition"
          >
            {editingId ? "Запази промените" : "Добави продукт"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
              className="px-4 py-2 rounded-lg border"
            >
              Отказ
            </button>
          )}
        </div>
      </form>

      <h2 className="font-display text-lg mb-3">Всички продукти</h2>
      <div className="space-y-3">
        {products.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-xl p-4 border border-black/5 flex items-center justify-between"
          >
            <div>
              <p className="font-medium">
                {p.name}{" "}
                {!p.available && (
                  <span className="text-xs text-red-500 ml-2">(скрит)</span>
                )}
              </p>
              <p className="text-sm text-charcoal/60">
                {p.price.toFixed(2)} лв. {p.category ? `· ${p.category}` : ""}
              </p>
            </div>
            <div className="flex gap-3 text-sm">
              <button onClick={() => handleEdit(p)} className="text-terracotta hover:underline">
                Редакция
              </button>
              <button
                onClick={() => handleDelete(p.id)}
                className="text-red-600 hover:underline"
              >
                Изтрий
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
