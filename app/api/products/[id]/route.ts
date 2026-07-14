import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return session && session.user.role === "ADMIN" ? session : null;
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Нямате достъп." }, { status: 403 });

  const body = await req.json();
  const { name, description, price, imageUrl, category, available } = body;

  const product = await prisma.product.update({
    where: { id: params.id },
    data: {
      name,
      description,
      price: price !== undefined ? parseFloat(price) : undefined,
      imageUrl,
      category,
      available,
    },
  });

  return NextResponse.json(product);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Нямате достъп." }, { status: 403 });

  await prisma.product.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
