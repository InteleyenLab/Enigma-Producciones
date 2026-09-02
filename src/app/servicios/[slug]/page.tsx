import { notFound } from "next/navigation";
import { ServiceDetail } from "@/components/site/service-detail";
import { SERVICE_SLUGS } from "@/lib/services-data";

export function generateStaticParams() {
  return SERVICE_SLUGS.map((slug) => ({ slug }));
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!SERVICE_SLUGS.includes(slug)) notFound();
  return <ServiceDetail slug={slug} />;
}
