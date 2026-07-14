"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useCart } from "./CartContext";
import { useLanguage } from "./LanguageContext";

export default function Navbar() {
  const { data: session } = useSession();
  const { items } = useCart();
  const { lang, setLang, t } = useLanguage();
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <nav className="bg-charcoal text-cream px-6 py-4 flex items-center justify-between flex-wrap gap-3">
      <Link href="/" className="font-display text-2xl tracking-wide">
        🍽️ {t("brand")}
      </Link>
      <div className="flex items-center gap-5 text-sm flex-wrap">
        <Link href="/" className="hover:text-terracotta transition">
          {t("nav_menu")}
        </Link>
        <Link href="/cart" className="hover:text-terracotta transition relative">
          {t("nav_cart")}
          {count > 0 && (
            <span className="absolute -top-2 -right-3 bg-terracotta text-white text-xs rounded-full px-1.5 py-0.5">
              {count}
            </span>
          )}
        </Link>
        {session && (
          <Link href="/orders" className="hover:text-terracotta transition">
            {t("nav_orders")}
          </Link>
        )}
        {(session?.user.role === "STAFF" || session?.user.role === "ADMIN") && (
          <Link href="/staff" className="hover:text-terracotta transition">
            {t("nav_staff")}
          </Link>
        )}
        {session?.user.role === "ADMIN" && (
          <Link href="/admin" className="hover:text-terracotta transition">
            {t("nav_admin")}
          </Link>
        )}
        {session ? (
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="hover:text-terracotta transition"
          >
            {t("nav_logout")} ({session.user.name || session.user.email})
          </button>
        ) : (
          <Link href="/login" className="hover:text-terracotta transition">
            {t("nav_login")}
          </Link>
        )}
        <div className="flex border border-cream/30 rounded-full overflow-hidden text-xs">
          <button
            onClick={() => setLang("bg")}
            className={`px-2 py-1 ${lang === "bg" ? "bg-terracotta" : ""}`}
          >
            BG
          </button>
          <button
            onClick={() => setLang("en")}
            className={`px-2 py-1 ${lang === "en" ? "bg-terracotta" : ""}`}
          >
            EN
          </button>
        </div>
      </div>
    </nav>
  );
}
