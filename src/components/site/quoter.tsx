"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Heart, Crown, Briefcase, PartyPopper, Users, Check, Send,
  Loader2, Gem, Sparkles, Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/lang-provider";
import { SITE, waLink } from "@/lib/site-config";
import { cn } from "@/lib/utils";

type EventType = "bodas" | "quinceaneras" | "corporativos" | "otros";
type GuestSize = "small" | "medium" | "large" | "xlarge";
type PackageKey = "esencial" | "premium" | "signature";

interface ServiceDto {
  id: string;
  slug: string;
  nameEs: string;
  nameEn: string;
}

const TYPE_META: { key: EventType; icon: typeof Heart }[] = [
  { key: "bodas", icon: Heart },
  { key: "quinceaneras", icon: Crown },
  { key: "corporativos", icon: Briefcase },
  { key: "otros", icon: PartyPopper },
];

const GUESTS: GuestSize[] = ["small", "medium", "large", "xlarge"];

// Lógica de paquete recomendado según servicios y escala
function recommendPackage(count: number, slugs: string[], guests: GuestSize): PackageKey {
  const big = slugs.includes("sonido") && slugs.includes("iluminacion");
  const wow = slugs.includes("efectos") || slugs.includes("pantallas");
  if (count >= 5 || (big && wow) || (big && (guests === "large" || guests === "xlarge"))) return "signature";
  if (count >= 3 || wow) return "premium";
  return "esencial";
}

export function Quoter() {
  const { lang, t } = useLang();
  const { toast } = useToast();

  const [eventType, setEventType] = useState<EventType | null>(null);
  const [guests, setGuests] = useState<GuestSize | null>(null);
  const [allServices, setAllServices] = useState<ServiceDto[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  // Cargar servicios
  useEffect(() => {
    fetch("/api/services")
      .then((r) => r.json())
      .then((d) => Array.isArray(d.services) && setAllServices(d.services))
      .catch(() => {});
  }, []);

  // Preselección desde la sección de servicios vía evento de ventana
  useEffect(() => {
    const onPreselect = (e: Event) => {
      const slug = (e as CustomEvent<string>).detail;
      if (slug) setSelected((prev) => (prev.includes(slug) ? prev : [...prev, slug]));
    };
    window.addEventListener("enigma-preselect-service", onPreselect);
    return () => window.removeEventListener("enigma-preselect-service", onPreselect);
  }, []);

  const toggle = (slug: string) =>
    setSelected((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));

  const pkg: PackageKey | null =
    eventType && guests ? recommendPackage(selected.length, selected, guests) : null;

  const selNames = useMemo(
    () =>
      selected
        .map((slug) => {
          const s = allServices.find((x) => x.slug === slug);
          if (!s) return "";
          return lang === "es" ? s.nameEs : s.nameEn;
        })
        .filter(Boolean),
    [selected, allServices, lang]
  );

  const stepsDone = [!!eventType, !!guests, selected.length > 0].filter(Boolean).length;

  const send = async () => {
    if (!name.trim()) return toast({ description: t.quoter.errName, variant: "destructive" });
    if (!phone.trim()) return toast({ description: t.quoter.errPhone, variant: "destructive" });
    if (selected.length === 0) return toast({ description: t.quoter.errServices, variant: "destructive" });

    setSending(true);
    let ok = false;
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          eventType,
          guests: guests ? { small: 50, medium: 150, large: 300, xlarge: 500 }[guests] : null,
          eventDate: date || null,
          services: JSON.stringify(selNames),
          package: pkg,
          message: message.trim() || null,
          source: "cotizador",
        }),
      });
      ok = res.ok;
    } catch {
      ok = false;
    }

    if (ok) {
      toast({ description: t.quoter.sent });
      // Construir mensaje de WhatsApp
      const lines = [
        lang === "es" ? "¡Hola ENIGMA! Quiero cotizar un evento:" : "Hi ENIGMA! I'd like a quote for an event:",
        `• ${lang === "es" ? "Tipo" : "Type"}: ${t.quoter.types[eventType!]}`,
        `• ${lang === "es" ? "Invitados" : "Guests"}: ${guests ? t.quoter.guests[guests] : "-"}`,
        `• ${lang === "es" ? "Paquete recomendado" : "Recommended package"}: ${t.packages[pkg!]}`,
        `• ${lang === "es" ? "Servicios" : "Services"}: ${selNames.join(", ")}`,
        `• ${lang === "es" ? "Nombre" : "Name"}: ${name.trim()}`,
        date ? `• ${lang === "es" ? "Fecha estimada" : "Estimated date"}: ${date}` : null,
        message.trim() ? `• ${lang === "es" ? "Nota" : "Note"}: ${message.trim()}` : null,
      ].filter(Boolean);
      window.open(waLink(lines.join("\n")), "_blank");
    } else {
      toast({ description: t.quoter.error, variant: "destructive" });
    }
    setSending(false);
  };

  const PKG_ICON: Record<PackageKey, typeof Gem> = { esencial: Star, premium: Sparkles, signature: Gem };

  return (
    <section id="cotiza" className="py-20 sm:py-28 relative overflow-hidden" aria-label={t.quoter.kicker}>
      {/* fondo sutil dorado */}
      <div
        className="absolute inset-0 opacity-[0.07] bg-cover bg-center -z-10"
        style={{ backgroundImage: "url('/images/hero/gold-particles.jpg')" }}
      />
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs tracking-[0.3em] uppercase text-gold">{t.quoter.kicker}</p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-semibold">{t.quoter.title}</h2>
          <div className="gold-line w-24 mx-auto mt-6" />
          <p className="mt-6 text-foreground/70 leading-relaxed">{t.quoter.subtitle}</p>
        </div>

        <div className="mt-12 grid lg:grid-cols-5 gap-6 max-w-5xl mx-auto">
          {/* Panel de pasos */}
          <div className="lg:col-span-3 space-y-8">
            {/* Paso 1: tipo */}
            <div className="gold-ring-card rounded-lg bg-card/70 backdrop-blur p-6">
              <p className="text-[11px] uppercase tracking-[0.25em] text-gold/80">
                {t.quoter.step} 1 · {stepsDone >= 1 ? "✓" : "…"}
              </p>
              <h3 className="mt-1.5 font-display text-lg font-semibold">{t.quoter.stepType}</h3>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {TYPE_META.map(({ key, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setEventType(key)}
                    className={cn(
                      "flex flex-col items-center gap-2 rounded-lg border px-3 py-4 text-sm transition-all",
                      eventType === key
                        ? "border-gold bg-gold/10 text-gold shadow-[0_0_18px_rgba(201,162,39,0.18)]"
                        : "border-gold/20 text-foreground/70 hover:border-gold/50 hover:text-gold"
                    )}
                    aria-pressed={eventType === key}
                  >
                    <Icon className="w-6 h-6" aria-hidden />
                    {t.quoter.types[key]}
                  </button>
                ))}
              </div>
            </div>

            {/* Paso 2: invitados */}
            <div className="gold-ring-card rounded-lg bg-card/70 backdrop-blur p-6">
              <p className="text-[11px] uppercase tracking-[0.25em] text-gold/80">
                {t.quoter.step} 2 · {stepsDone >= 2 ? "✓" : "…"}
              </p>
              <h3 className="mt-1.5 font-display text-lg font-semibold flex items-center gap-2">
                <Users className="w-5 h-5 text-gold" aria-hidden />
                {t.quoter.stepGuests}
              </h3>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {GUESTS.map((g) => (
                  <button
                    key={g}
                    onClick={() => setGuests(g)}
                    className={cn(
                      "rounded-full border px-3 py-2.5 text-sm transition-all",
                      guests === g
                        ? "border-gold bg-gold text-[#0b0a08] font-semibold"
                        : "border-gold/20 text-foreground/70 hover:border-gold/50 hover:text-gold"
                    )}
                    aria-pressed={guests === g}
                  >
                    {t.quoter.guests[g]}
                  </button>
                ))}
              </div>
            </div>

            {/* Paso 3: servicios */}
            <div className="gold-ring-card rounded-lg bg-card/70 backdrop-blur p-6">
              <p className="text-[11px] uppercase tracking-[0.25em] text-gold/80">
                {t.quoter.step} 3 · {stepsDone >= 3 ? "✓" : "…"}
              </p>
              <h3 className="mt-1.5 font-display text-lg font-semibold">{t.quoter.stepServices}</h3>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {allServices.map((s) => {
                  const on = selected.includes(s.slug);
                  return (
                    <button
                      key={s.id}
                      onClick={() => toggle(s.slug)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-4 h-10 text-sm transition-all",
                        on
                          ? "border-gold bg-gold text-[#0b0a08] font-semibold"
                          : "border-gold/25 text-foreground/75 hover:border-gold/60 hover:text-gold"
                      )}
                      aria-pressed={on}
                    >
                      {on && <Check className="w-4 h-4" aria-hidden />}
                      {lang === "es" ? s.nameEs : s.nameEn}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Paso 4: datos */}
            <div className="gold-ring-card rounded-lg bg-card/70 backdrop-blur p-6">
              <p className="text-[11px] uppercase tracking-[0.25em] text-gold/80">{t.quoter.step} 4</p>
              <h3 className="mt-1.5 font-display text-lg font-semibold">{t.quoter.stepDetails}</h3>
              <div className="mt-4 grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="q-name">{t.quoter.details.name} *</Label>
                  <Input id="q-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t.quoter.details.namePh} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="q-phone">{t.quoter.details.phone} *</Label>
                  <Input id="q-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t.quoter.details.phonePh} inputMode="tel" />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="q-date">{t.quoter.details.date}</Label>
                  <Input id="q-date" value={date} onChange={(e) => setDate(e.target.value)} placeholder={t.quoter.details.datePh} />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="q-msg">{t.quoter.details.message}</Label>
                  <Textarea id="q-msg" value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t.quoter.details.messagePh} rows={3} />
                </div>
              </div>
            </div>
          </div>

          {/* Resumen lateral fijo */}
          <aside className="lg:col-span-2">
            <div className="lg:sticky lg:top-24 gold-ring-card rounded-lg bg-gradient-to-b from-[#1a150c] to-[#12100a] p-6">
              <h3 className="font-display text-lg font-semibold text-gold">{t.quoter.recommended}</h3>
              {pkg ? (
                <motion.div
                  key={pkg}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 rounded-lg border border-gold/30 bg-gold/5 p-5 text-center"
                >
                  {(() => {
                    const Icon = PKG_ICON[pkg];
                    return <Icon className="mx-auto w-9 h-9 text-gold" aria-hidden />;
                  })()}
                  <p className="mt-2 font-display text-2xl font-semibold text-gradient-gold">{t.packages[pkg]}</p>
                  <p className="mt-2 text-sm text-foreground/70 leading-relaxed">{t.packages[pkg + "Desc" as keyof typeof t.packages]}</p>
                </motion.div>
              ) : (
                <div className="mt-4 rounded-lg border border-dashed border-gold/25 p-5 text-center text-sm text-muted-foreground">
                  {lang === "es"
                    ? "Completa los pasos 1 y 2 para ver tu paquete recomendado."
                    : "Complete steps 1 and 2 to see your recommended package."}
                </div>
              )}

              <div className="mt-5">
                <p className="text-[11px] uppercase tracking-[0.2em] text-gold/80">{t.quoter.selected}</p>
                {selNames.length ? (
                  <ul className="mt-2 space-y-1.5">
                    {selNames.map((n) => (
                      <li key={n} className="flex items-center gap-2 text-sm text-foreground/85">
                        <Check className="w-3.5 h-3.5 text-gold shrink-0" aria-hidden />
                        {n}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground italic">{t.quoter.none}</p>
                )}
              </div>

              <Button
                onClick={send}
                disabled={sending}
                className="mt-6 w-full h-12 rounded-full bg-gold hover:bg-gold-light text-[#0b0a08] font-semibold text-base shadow-[0_0_24px_rgba(201,162,39,0.3)]"
              >
                {sending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" aria-hidden />
                    {t.quoter.sending}
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 mr-2" aria-hidden />
                    {t.quoter.sendWhatsapp}
                  </>
                )}
              </Button>
              <p className="mt-3 text-center text-xs text-muted-foreground">
                {SITE.phone} · WhatsApp
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
