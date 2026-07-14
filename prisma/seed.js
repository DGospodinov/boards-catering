// Пълни базата с примерни продукти + един админ акаунт за начало
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin1234", 10);
  await prisma.user.upsert({
    where: { email: "admin@catering.bg" },
    update: {},
    create: {
      email: "admin@catering.bg",
      name: "Администратор",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const staffPassword = await bcrypt.hash("staff1234", 10);
  await prisma.user.upsert({
    where: { email: "kurier@catering.bg" },
    update: {},
    create: {
      email: "kurier@catering.bg",
      name: "Демо куриер",
      password: staffPassword,
      role: "STAFF",
    },
  });

  const products = [
    {
      name: "Сет за фирмен обяд",
      description: "Микс от сандвичи, салати и десерти за 10 души.",
      price: 89.9,
      category: "Комплекти",
      imageUrl: "",
    },
    {
      name: "Плато студени предястия",
      description: "Разнообразие от домашни колбаси, сирена и маслини.",
      price: 45.5,
      category: "Плата",
      imageUrl: "",
    },
    {
      name: "Кетъринг за сватба - основно ястие",
      description: "Печено месо със сезонни гарнитури, за персона.",
      price: 24.0,
      category: "Основни ястия",
      imageUrl: "",
    },
    {
      name: "Кутия десерти",
      description: "12 бр. асорти домашни десерти.",
      price: 32.0,
      category: "Десерти",
      imageUrl: "",
    },
  ];

  for (const p of products) {
    await prisma.product.create({ data: p });
  }

  console.log("Seed завършен.");
  console.log("Админ:  admin@catering.bg / admin1234");
  console.log("Персонал/куриер: kurier@catering.bg / staff1234");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
