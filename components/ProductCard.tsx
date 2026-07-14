"use client";

import { useCart } from "./CartContext";
import { useLanguage } from "./LanguageContext";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl?: string | null;
  category?: string | null;
};

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { t } = useLanguage();

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden flex flex-col">
      <div className="h-40 bg-olive/10 flex items-center justify-center text-4xl">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          "🍲"
        )}
      </div>
      <div className="p-4 flex flex-col flex-1">
        {product.category && (
          <span className="text-xs uppercase tracking-wide text-olive font-medium">
            {product.category}
          </span>
        )}
        <h3 className="font-display text-lg mt-1">{product.name}</h3>
        <p className="text-sm text-charcoal/70 mt-1 flex-1">{product.description}</p>
        <div className="flex items-center justify-between mt-4">
          <span className="font-semibold text-terracottaDark">
            {product.price.toFixed(2)} лв.
          </span>
          <button
            onClick={() =>
              addItem({ productId: product.id, name: product.name, price: product.price })
            }
            className="bg-terracotta hover:bg-terracottaDark text-white text-sm px-3 py-1.5 rounded-lg transition"
          >
            {t("add_to_cart")}
          </button>
        </div>
      </div>
    </div>
  );
}
