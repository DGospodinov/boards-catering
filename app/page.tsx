import { prisma } from "@/lib/prisma";
import HomeContent from "@/components/HomeContent";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await prisma.product.findMany({
    where: { available: true },
    orderBy: { createdAt: "desc" },
  });

  return <HomeContent products={products} />;
}
