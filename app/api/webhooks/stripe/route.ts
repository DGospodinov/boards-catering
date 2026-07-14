import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { sendOrderPaidCustomerEmail } from "@/lib/email";
import Stripe from "stripe";

// Stripe изпраща тук събития при успешно/неуспешно плащане.
// Задължително регистрирайте този ендпойнт в Stripe Dashboard -> Webhooks
// с URL: https://вашия-домейн/api/webhooks/stripe
export async function POST(req: Request) {
  const body = await req.text();
  const signature = headers().get("stripe-signature") as string;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET as string
    );
  } catch (err: any) {
    console.error("Webhook грешка при проверка на подписа:", err.message);
    return NextResponse.json({ error: "Невалиден webhook." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.orderId;
    if (orderId) {
      const order = await prisma.order.update({
        where: { id: orderId },
        data: { status: "PAID" },
        include: { items: true, user: true },
      });

      sendOrderPaidCustomerEmail(order.user.email, {
        id: order.id,
        total: order.total,
        items: order.items,
      }).catch(() => {});
    }
  }

  return NextResponse.json({ received: true });
}
