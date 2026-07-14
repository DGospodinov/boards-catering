import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireStaff() {
  const session = await getServerSession(authOptions);
  if (!session) return null;
  if (session.user.role !== "STAFF" && session.user.role !== "ADMIN") return null;
  return session;
}

export async function GET() {
  const session = await requireStaff();
  if (!session) return NextResponse.json({ error: "Нямате достъп." }, { status: 403 });

  const orders = await prisma.order.findMany({
    where: { status: { not: "PENDING" } },
    include: { items: true, user: true, courier: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(orders);
}
