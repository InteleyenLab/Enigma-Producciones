import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetail } from "@/components/site/service-detail";
import { SERVICE_SLUGS, SERVICES } from "@/lib/services-data";

export function generateStaticParams() {
  return SERVICE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const s = SERVICES.find((item) => item.slug === slug);
  if (!s) return {};

  const title = `${s.name.es} para Eventos en Cartagena`;
  const description = `${s.short.es} Producción técnica con ENIGMA Producciones.`;

  return {
    title,
    description,
    alternates: {
      canonical: `/servicios/${slug}`,
    },
    openGraph: {
      title,
      description,
      images: [s.image],
    },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!SERVICE_SLUGS.includes(slug)) notFound();
  return <ServiceDetail slug={slug} />;
}
