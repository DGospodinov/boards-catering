"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/components/CartContext";
import { useLanguage } from "@/components/LanguageContext";

export default function CheckoutSuccessPage() {
  const { clearCart } = useCart();
  const { t } = useLanguage();

  useEffect(() => {
    clearCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-md mx-auto py-20 px-6 text-center">
      <div className="text-5xl mb-4">✅</div>
      <h1 className="font-display text-2xl mb-2">{t("success_title")}</h1>
      <p className="text-charcoal/70">{t("success_body")}</p>
      <Link href="/orders" className="text-terracotta underline mt-4 inline-block">
        {t("view_orders")}
      </Link>
    </div>
  );
}
