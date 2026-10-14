"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { MessageCircle } from "lucide-react";
import { waLink } from "@/lib/site-config";
import { useLang } from "@/components/lang-provider";

export interface FaqEntry {
  q: string;
  a: string;
}

/** Acordeón de preguntas frecuentes con acentos dorados. */
export function Faq({ items }: { items: readonly FaqEntry[] }) {
  const { lang } = useLang();
  return (
    <div className="mx-auto max-w-3xl">
      <Accordion type="single" collapsible className="space-y-3">
        {items.map((f, i) => (
          <AccordionItem
            key={i}
            value={`f-${i}`}
            className="gold-ring-card overflow-hidden rounded-xl bg-card px-5 data-[state=open]:bg-secondary/60"
          >
            <AccordionTrigger className="py-5 text-left font-display text-base font-medium tracking-wide hover:text-gold hover:no-underline sm:text-lg [&>svg]:text-gold [&>svg]:transition-transform">
              <span className="mr-3 text-sm text-gold/70">{String(i + 1).padStart(2, "0")}</span>
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="pb-5 pl-8 text-sm leading-relaxed text-foreground/70 sm:text-base">
              {f.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <p className="mt-8 text-center text-sm text-foreground/60">
        <a
          href={waLink(
            lang === "es" ? "¡Hola ENIGMA! Tengo una pregunta." : "Hi ENIGMA! I have a question."
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-gold underline-offset-4 transition-colors hover:text-gold-light hover:underline"
        >
          <MessageCircle className="h-4 w-4" aria-hidden />
          <span>{lang === "es" ? "¿Otra duda? Escríbenos por WhatsApp" : "Another question? Text us on WhatsApp"}</span>
        </a>
      </p>
    </div>
  );
}
