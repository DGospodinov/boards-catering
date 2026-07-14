import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Публичен списък с наличните продукти
export async function GET() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(products);
}

// Само админ може да добавя нов продукт
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Нямате достъп." }, { status: 403 });
  }

  const body = await req.json();
  const { name, description, price, imageUrl, category, available } = body;

  if (!name || !description || price === undefined) {
    return NextResponse.json({ error: "Липсват задължителни полета." }, { status: 400 });
  }

  const product = await prisma.product.create({
    data: {
      name,
      description,
      price: parseFloat(price),
      imageUrl: imageUrl || null,
      category: category || null,
      available: available ?? true,
    },
  });

  return NextResponse.json(product);
}
