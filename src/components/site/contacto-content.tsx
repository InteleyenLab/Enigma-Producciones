"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Clock,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { PageHero } from "@/components/site/page-hero";
import { Reveal, Stagger, StaggerItem } from "@/components/site/reveal";
import { useLang } from "@/components/lang-provider";
import { waLink, SITE } from "@/lib/site-config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { trackEvent } from "@/lib/meta-pixel";

export function ContactoContent() {
  const { lang, t } = useLang();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !msg.trim()) {
      toast.error(!name.trim() ? t.contact.errName : !phone.trim() ? t.contact.errPhone : t.contact.errMsg);
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, message: msg, source: "contacto" }),
      });
      if (res.ok) {
        trackEvent("Contact", { content_name: "Formulario de Contacto" });
        toast.success(t.contact.sent);
        setName("");
        setPhone("");
        setMsg("");
      } else {
        toast.error(t.contact.error);
      }
    } catch {
      toast.error(t.contact.error);
    } finally {
      setSending(false);
    }
  };

  const channels = [
    {
      icon: MessageCircle,
      label: "WhatsApp Oficial",
      value: `${SITE.phone} · ${SITE.phoneSecondary}`,
      href: waLink(lang === "es" ? "¡Hola ENIGMA! Quiero cotizar un evento." : "Hi ENIGMA! I'd like a quote for an event."),
      external: true,
    },
    {
      icon: Phone,
      label: t.contact.call,
      value: `${SITE.phone} / ${SITE.phoneSecondary}`,
      href: `tel:${SITE.phoneRaw}`,
      external: false,
    },
    {
      icon: Instagram,
      label: "Email & Instagram",
      value: `${SITE.email} · @${SITE.instagram}`,
      href: `mailto:${SITE.email}`,
      external: false,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          kicker={t.contact.kicker}
          title={t.contact.title}
          subtitle={t.contact.subtitle}
          image="/images/gallery/sofitel_baru_boda.webp"
          backHref="/"
          backLabel={t.nav.home}
        />

        <section className="container mx-auto px-4 py-16 sm:py-20">
          <Stagger className="grid gap-4 sm:grid-cols-3">
            {channels.map((c) => (
              <StaggerItem key={c.label} className="h-full">
                <a
                  href={c.href}
                  target={c.external ? "_blank" : undefined}
                  rel={c.external ? "noopener noreferrer" : undefined}
                  className="gold-ring-card group flex h-full flex-col items-center gap-3 rounded-2xl bg-card p-7 text-center transition-all duration-300 hover:-translate-y-1 active:scale-[0.99]"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold transition-colors group-hover:bg-gold group-hover:text-ink">
                    <c.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="text-sm uppercase tracking-[0.18em] text-foreground/55">{c.label}</span>
                  <span className="font-medium text-gold">{c.value}</span>
                </a>
              </StaggerItem>
            ))}
          </Stagger>

          <div className="mt-14 grid gap-10 lg:grid-cols-2">
            {/* Formulario */}
            <Reveal>
              <div className="gold-ring-card h-full rounded-2xl bg-card p-7 sm:p-9">
                <h2 className="font-display text-2xl font-semibold">{t.contact.formTitle}</h2>
                <form
                  onSubmit={submit}
                  className="mt-6 space-y-5"
                  {...({
                    toolname: "contact_enigma_producciones",
                    tooldescription:
                      "Enviar mensaje directo o solicitud de cotización a ENIGMA Producciones en Cartagena",
                  } as Record<string, string>)}
                >
                  <div className="space-y-2">
                    <Label htmlFor="c-name" className="text-sm text-foreground/80">
                      {t.contact.formName}
                    </Label>
                    <Input
                      id="c-name"
                      name="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-11 border-gold/25 bg-background/60"
                      placeholder={lang === "es" ? "Tu nombre" : "Your name"}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="c-phone" className="text-sm text-foreground/80">
                      {t.contact.formPhone}
                    </Label>
                    <Input
                      id="c-phone"
                      name="phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="h-11 border-gold/25 bg-background/60"
                      placeholder="+57 300 000 0000"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="c-msg" className="text-sm text-foreground/80">
                      {t.contact.formMsg}
                    </Label>
                    <Textarea
                      id="c-msg"
                      name="message"
                      value={msg}
                      onChange={(e) => setMsg(e.target.value)}
                      rows={5}
                      className="border-gold/25 bg-background/60"
                      placeholder={lang === "es" ? "Cuéntanos de tu evento..." : "Tell us about your event..."}
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={sending}
                    className="h-12 w-full rounded-full bg-gold font-semibold text-ink shadow-[0_4px_20px_rgba(201,162,39,0.3)] transition-all duration-150 hover:bg-gold-light active:scale-[0.98]"
                  >
                    {sending ? (
                      t.contact.sending
                    ) : (
                      <>
                        <Send className="mr-1.5 h-4 w-4" aria-hidden />
                        {t.contact.formSend}
                      </>
                    )}
                  </Button>
                </form>
              </div>
            </Reveal>

            {/* Hub de Operaciones Técnicas */}
            <Reveal delay={0.12}>
              <div className="flex h-full flex-col gap-5">
                <div className="gold-ring-card relative min-h-[220px] overflow-hidden rounded-2xl bg-card border border-gold/20">
                  <Image
                    src="/images/gallery/portafolio_p7_2.jpg"
                    alt="Centro de Operaciones ENIGMA Producciones"
                    fill
                    className="object-cover"
                    sizes="(max-width:1024px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a08]/90 via-[#0b0a08]/40 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-3 py-1 text-xs font-semibold text-gold backdrop-blur-sm">
                      <Sparkles className="h-3.5 w-3.5" /> Producción Técnica Integral
                    </span>
                    <p className="mt-2 font-display text-lg font-bold text-scene-fg">
                      Cartagena de Indias · Colombia
                    </p>
                  </div>
                </div>

                <div className="gold-ring-card rounded-2xl bg-card p-6 sm:p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="flex items-center gap-2.5 font-display text-xl font-semibold">
                      <ShieldCheck className="h-5 w-5 text-gold" aria-hidden />
                      {t.contact.mapTitle}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-foreground/75">{t.contact.mapText}</p>

                    <div className="mt-5 space-y-2.5 text-xs text-foreground/80">
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>Operadores e ingenieros de sonido e iluminación certificados en vivo.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>Rider técnico homologado para recintos patrimoniales y centros de convenciones.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>Sistemas de respaldo eléctrico y equipos redundantes en sitio.</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-gold/15 pt-4 space-y-2 text-xs text-foreground/65">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gold shrink-0" />
                      <span>{t.contact.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gold shrink-0" />
                      <span>{t.contact.hours}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
