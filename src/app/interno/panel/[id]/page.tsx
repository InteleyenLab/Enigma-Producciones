import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { QuoteDetailView } from "@/components/interno/quote-detail-view";
import { loadSettings } from "@/lib/interno-settings";
import { ensureShareToken, originFromHeaders } from "@/lib/share";
import { getCleanInventoryForQuoter } from "@/lib/inventory-service";
import { getQuoteVersions } from "@/lib/quote-versions";

export const dynamic = "force-dynamic";

export default async function QuoteDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ s?: string; mode?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  await requireSession(sp?.s);
  const { id } = await params;

  const [quote, inventoryRows, settings, origin] = await Promise.all([
    db.quote.findUnique({ where: { id } }).catch(() => null),
    getCleanInventoryForQuoter(),
    loadSettings(),
    originFromHeaders(),
  ]);

  if (!quote) notFound();

  const [shareToken, versions] = await Promise.all([
    ensureShareToken(quote),
    getQuoteVersions(quote, settings.ivaRate),
  ]);

  return (
    <QuoteDetailView
      quote={{
        ...quote,
        createdAt: quote.createdAt.toISOString(),
        updatedAt: quote.updatedAt.toISOString(),
      }}
      versions={versions}
      inventory={inventoryRows}
      settings={{
        ivaRate: settings.ivaRate,
        validityDays: settings.validityDays,
        termsDefault: settings.termsDefault,
      }}
      shareToken={shareToken}
      origin={origin}
      sessionToken={sp?.s}
      initialMode={sp?.mode === "edit" ? "edit" : "view"}
    />
  );
}
