import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendOutForDeliveryEmail } from "@/lib/email";

async function requireStaff() {
  const session = await getServerSession(authOptions);
  if (!session) return null;
  if (session.user.role !== "STAFF" && session.user.role !== "ADMIN") return null;
  return session;
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await requireStaff();
  if (!session) return NextResponse.json({ error: "Нямате достъп." }, { status: 403 });

  const { status, courierId, notes } = await req.json();

  const order = await prisma.order.update({
    where: { id: params.id },
    data: {
      status: status || undefined,
      courierId: courierId === undefined ? undefined : courierId || null,
      notes: notes === undefined ? undefined : notes,
    },
    include: { user: true },
  });

  if (status === "OUT_FOR_DELIVERY") {
    sendOutForDeliveryEmail(order.user.email, order.id).catch(() => {});
  }

  return NextResponse.json(order);
}
