import nodemailer from "nodemailer";

// Изпраща имейли през SMTP. Работи с всеки доставчик (Gmail, SendGrid, Mailgun,
// собствен домейн и т.н.) — само сложете данните в .env (виж README.md).
function getTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
}

async function sendMail(to: string, subject: string, html: string) {
  // Ако SMTP не е конфигуриран (напр. при локална разработка без имейл), пропускаме
  // изпращането тихо, вместо да чупим поръчката.
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.log(`[имейл прескочен — SMTP не е конфигуриран] До: ${to} | ${subject}`);
    return;
  }
  try {
    const transporter = getTransporter();
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error("Грешка при изпращане на имейл:", err);
  }
}

type OrderItemLike = { name: string; quantity: number; price: number };

function itemsToHtml(items: OrderItemLike[]) {
  return items
    .map((i) => `<li>${i.quantity} × ${i.name} — ${(i.price * i.quantity).toFixed(2)} лв.</li>`)
    .join("");
}

// Известие до екипа/админа при нова поръчка (в статус "чакаща плащане" или платена)
export async function sendNewOrderAdminNotification(order: {
  id: string;
  total: number;
  customerName?: string | null;
  customerPhone?: string | null;
  customerAddress?: string | null;
  deliveryMethod: string;
  items: OrderItemLike[];
}) {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (!adminEmail) return;

  await sendMail(
    adminEmail,
    `Нова поръчка #${order.id.slice(-6)}`,
    `
      <h2>Нова поръчка</h2>
      <p><strong>Клиент:</strong> ${order.customerName || "—"} (${order.customerPhone || "—"})</p>
      <p><strong>Адрес:</strong> ${order.customerAddress || "—"}</p>
      <p><strong>Начин на доставка:</strong> ${
        order.deliveryMethod === "COURIER" ? "С куриер" : "Взимане от място"
      }</p>
      <ul>${itemsToHtml(order.items)}</ul>
      <p><strong>Общо:</strong> ${order.total.toFixed(2)} лв.</p>
    `
  );
}

// Потвърждение до клиента при успешно платена поръчка
export async function sendOrderPaidCustomerEmail(
  to: string,
  order: { id: string; total: number; items: OrderItemLike[] }
) {
  await sendMail(
    to,
    `Поръчката ви е потвърдена — #${order.id.slice(-6)}`,
    `
      <h2>Благодарим за поръчката!</h2>
      <p>Плащането е получено успешно. Ето какво поръчахте:</p>
      <ul>${itemsToHtml(order.items)}</ul>
      <p><strong>Общо:</strong> ${order.total.toFixed(2)} лв.</p>
      <p>Ще се свържем с вас, ако е нужно допълнително потвърждение.</p>
    `
  );
}

// Известие до клиента, когато поръчката е предадена на куриер
export async function sendOutForDeliveryEmail(to: string, orderId: string) {
  await sendMail(
    to,
    `Поръчката ви е на път — #${orderId.slice(-6)}`,
    `<p>Вашата поръчка е предадена на куриер и е на път към вас.</p>`
  );
}
