"use client";

import { useLanguage } from "./LanguageContext";
import ProductCard from "./ProductCard";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl?: string | null;
  category?: string | null;
};

export default function HomeContent({ products }: { products: Product[] }) {
  const { t } = useLanguage();

  return (
    <div>
      <section className="bg-terracotta text-white py-16 px-6 text-center">
        <h1 className="font-display text-4xl md:text-5xl">{t("hero_title")}</h1>
        <p className="mt-3 text-white/90 max-w-xl mx-auto">{t("hero_subtitle")}</p>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-12">
        <h2 className="font-display text-2xl mb-6">{t("menu_title")}</h2>
        {products.length === 0 ? (
          <p className="text-charcoal/60">{t("menu_empty")}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
