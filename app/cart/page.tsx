"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartContext";
import { useLanguage } from "@/components/LanguageContext";
import Link from "next/link";

const COURIER_DELIVERY_FEE = 5;

export default function CartPage() {
  const { items, updateQuantity, removeItem, total } = useCart();
  const { data: session } = useSession();
  const { t } = useLanguage();
  const router = useRouter();
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<"PICKUP" | "COURIER">("PICKUP");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const deliveryFee = deliveryMethod === "COURIER" ? COURIER_DELIVERY_FEE : 0;
  const grandTotal = total + deliveryFee;

  async function handleCheckout() {
    if (!session) {
      router.push("/login");
      return;
    }
    if (deliveryMethod === "COURIER" && !customerAddress) {
      setError(t("address"));
      return;
    }
    setLoading(true);
    setError("");

    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        customerName,
        customerPhone,
        customerAddress,
        deliveryMethod,
      }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Грешка при поръчката.");
      return;
    }
    window.location.href = data.url;
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-6 text-center">
        <p className="text-charcoal/70">{t("cart_empty")}</p>
        <Link href="/" className="text-terracotta underline mt-2 inline-block">
          {t("browse_menu")}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-6">
      <h1 className="font-display text-2xl mb-6">{t("cart_title")}</h1>
      <div className="space-y-4">
        {items.map((item) => (
          <div
            key={item.productId}
            className="flex items-center justify-between bg-white rounded-xl p-4 border border-black/5"
          >
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-charcoal/60">{item.price.toFixed(2)} лв.</p>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) => updateQuantity(item.productId, parseInt(e.target.value) || 1)}
                className="w-16 border rounded-lg px-2 py-1 text-center"
              />
              <button
                onClick={() => removeItem(item.productId)}
                className="text-red-600 text-sm hover:underline"
              >
                {t("remove")}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 bg-white rounded-xl p-5 border border-black/5 space-y-3">
        <h2 className="font-display text-lg">{t("delivery_details")}</h2>

        <div className="flex gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              checked={deliveryMethod === "PICKUP"}
              onChange={() => setDeliveryMethod("PICKUP")}
            />
            {t("pickup")}
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              checked={deliveryMethod === "COURIER"}
              onChange={() => setDeliveryMethod("COURIER")}
            />
            {t("courier")} (+{COURIER_DELIVERY_FEE.toFixed(2)} лв.)
          </label>
        </div>

        <input
          placeholder={t("contact_name")}
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          className="w-full border rounded-lg px-3 py-2"
        />
        <input
          placeholder={t("phone")}
          value={customerPhone}
          onChange={(e) => setCustomerPhone(e.target.value)}
          className="w-full border rounded-lg px-3 py-2"
        />
        {deliveryMethod === "COURIER" && (
          <input
            placeholder={t("address")}
            required
            value={customerAddress}
            onChange={(e) => setCustomerAddress(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        )}
      </div>

      <div className="mt-6 space-y-1 text-right">
        {deliveryFee > 0 && (
          <p className="text-sm text-charcoal/60">
            {t("delivery_fee_note")}: {deliveryFee.toFixed(2)} лв.
          </p>
        )}
        <div className="flex items-center justify-between">
          <span className="font-display text-xl">
            {t("total")}: {grandTotal.toFixed(2)} лв.
          </span>
          <button
            onClick={handleCheckout}
            disabled={loading}
            className="bg-terracotta text-white px-6 py-3 rounded-lg hover:bg-terracottaDark transition disabled:opacity-50"
          >
            {loading ? t("loading") : t("pay_with_card")}
          </button>
        </div>
      </div>
      {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
    </div>
  );
}
