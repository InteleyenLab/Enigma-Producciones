// Agrega 3 fotos de la categoría "grados" a la galería (idempotente)
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const items = [
  {
    url: "/images/gallery/grad_1.jpg",
    category: "grados",
    titleEs: "Fiesta de promoción PROM 2024",
    titleEn: "Prom 2024 graduation party",
    order: 16,
  },
  {
    url: "/images/gallery/grad_2.jpg",
    category: "grados",
    titleEs: "Gala de grados con banda en vivo",
    titleEn: "Graduation gala with live band",
    order: 17,
  },
  {
    url: "/images/gallery/grad_3.jpg",
    category: "grados",
    titleEs: "Class of 2024: DJ, pista y globos dorados",
    titleEn: "Class of 2024: DJ, dance floor and gold balloons",
    order: 18,
  },
];

async function main() {
  for (const it of items) {
    const exists = await db.galleryItem.findFirst({ where: { url: it.url } });
    if (!exists) {
      await db.galleryItem.create({ data: it });
      console.log("CREADO:", it.url);
    } else {
      console.log("YA EXISTE:", it.url);
    }
  }
  const total = await db.galleryItem.count();
  const grados = await db.galleryItem.count({ where: { category: "grados" } });
  console.log(`Total galería: ${total} · Grados: ${grados}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
