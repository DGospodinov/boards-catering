"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageContext";

export default function CheckoutCancelPage() {
  const { t } = useLanguage();

  return (
    <div className="max-w-md mx-auto py-20 px-6 text-center">
      <div className="text-5xl mb-4">⚠️</div>
      <h1 className="font-display text-2xl mb-2">{t("cancel_title")}</h1>
      <p className="text-charcoal/70">{t("cancel_body")}</p>
      <Link href="/cart" className="text-terracotta underline mt-4 inline-block">
        {t("back_to_cart")}
      </Link>
    </div>
  );
}
