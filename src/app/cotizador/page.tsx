"use client";

import { Suspense } from "react";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { PageHero } from "@/components/site/page-hero";
import { QuoterPro } from "@/components/site/quoter-pro";
import { useLang } from "@/components/lang-provider";

export default function CotizadorPage() {
  const { t } = useLang();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          kicker={t.quoter.kicker}
          title={t.quoter.title}
          subtitle={t.quoter.subtitle}
          image="/images/gallery/portafolio_p3_0.jpg"
          backHref="/"
          backLabel={t.nav.home}
        />
        <section className="pt-14 sm:pt-16">
          <Suspense fallback={<div className="min-h-[50svh]" />}>
            <QuoterPro />
          </Suspense>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
