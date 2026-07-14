import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { sendNewOrderAdminNotification } from "@/lib/email";

// Фиксирана такса за доставка с куриер. Може да се изнесе в .env, ако е нужно.
const COURIER_DELIVERY_FEE = 5;

// Приема количката от клиента, създава чакаща поръчка и Stripe сесия за плащане
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Трябва да влезете в профила си." }, { status: 401 });
  }

  const {
    items,
    customerName,
    customerPhone,
    customerAddress,
    deliveryMethod,
  } = await req.json();
  // items: [{ productId, quantity }]

  if (!items || items.length === 0) {
    return NextResponse.json({ error: "Количката е празна." }, { status: 400 });
  }

  const method = deliveryMethod === "COURIER" ? "COURIER" : "PICKUP";
  if (method === "COURIER" && !customerAddress) {
    return NextResponse.json(
      { error: "Адрес за доставка е задължителен при доставка с куриер." },
      { status: 400 }
    );
  }

  const productIds = items.map((i: any) => i.productId);
  const products = await prisma.product.findMany({ where: { id: { in: productIds } } });

  const orderItemsData = items.map((i: any) => {
    const product = products.find((p) => p.id === i.productId);
    if (!product) throw new Error("Продукт не е намерен");
    return {
      productId: product.id,
      name: product.name,
      quantity: i.quantity,
      price: product.price,
    };
  });

  const deliveryFee = method === "COURIER" ? COURIER_DELIVERY_FEE : 0;
  const total =
    orderItemsData.reduce((sum, it) => sum + it.price * it.quantity, 0) + deliveryFee;

  const order = await prisma.order.create({
    data: {
      userId: session.user.id,
      total,
      status: "PENDING",
      customerName,
      customerPhone,
      customerAddress,
      deliveryMethod: method,
      deliveryFee,
      items: { create: orderItemsData },
    },
    include: { items: true },
  });

  const lineItems: any[] = orderItemsData.map((it) => ({
    price_data: {
      currency: "bgn",
      product_data: { name: it.name },
      unit_amount: Math.round(it.price * 100),
    },
    quantity: it.quantity,
  }));

  if (deliveryFee > 0) {
    lineItems.push({
      price_data: {
        currency: "bgn",
        product_data: { name: "Такса доставка с куриер" },
        unit_amount: Math.round(deliveryFee * 100),
      },
      quantity: 1,
    });
  }

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: lineItems,
    success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/checkout/success?order=${order.id}`,
    cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/checkout/cancel`,
    metadata: { orderId: order.id },
  });

  await prisma.order.update({
    where: { id: order.id },
    data: { stripeSessionId: checkoutSession.id },
  });

  // Извежда екипа, че има нова (все още неплатена) поръчка
  sendNewOrderAdminNotification({
    id: order.id,
    total: order.total,
    customerName,
    customerPhone,
    customerAddress,
    deliveryMethod: method,
    items: order.items,
  }).catch(() => {});

  return NextResponse.json({ url: checkoutSession.url });
}
