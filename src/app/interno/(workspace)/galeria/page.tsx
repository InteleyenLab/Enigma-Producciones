import { requireSession } from "@/lib/interno-auth";
import { GaleriaAdmin } from "@/components/interno/galeria-admin";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gestor de Galería | ENIGMA Producciones",
  description: "Administra y sube fotografías de eventos reales con su ficha técnica.",
};

export const dynamic = "force-dynamic";

export default async function GaleriaPage({
  searchParams,
}: {
  searchParams?: Promise<{ s?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  await requireSession(sp?.s);

  return <GaleriaAdmin />;
}
