"use client";

import { useState } from "react";
import { Instagram, MapPin, MessageCircle, Phone, Send, Globe } from "lucide-react";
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

export default function ContactoPage() {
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
      label: "WhatsApp",
      value: SITE.phone,
      href: waLink(lang === "es" ? "¡Hola ENIGMA! Quiero cotizar un evento." : "Hi ENIGMA! I'd like a quote for an event."),
      external: true,
    },
    {
      icon: Phone,
      label: t.contact.call,
      value: SITE.phone,
      href: `tel:${SITE.phoneRaw}`,
      external: false,
    },
    {
      icon: Instagram,
      label: t.contact.follow,
      value: `@${SITE.instagram}`,
      href: SITE.instagramUrl,
      external: true,
    },
    {
      icon: Globe,
      label: "Web",
      value: SITE.website,
      href: `https://${SITE.website}`,
      external: true,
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
          image="/images/gallery/portafolio_p6_1.jpg"
          backHref="/"
          backLabel={t.nav.home}
        />

        <section className="container mx-auto px-4 py-16 sm:py-20">
          <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {channels.map((c) => (
              <StaggerItem key={c.label} className="h-full">
                <a
                  href={c.href}
                  target={c.external ? "_blank" : undefined}
                  rel={c.external ? "noopener noreferrer" : undefined}
                  className="gold-ring-card group flex h-full flex-col items-center gap-3 rounded-2xl bg-card p-7 text-center transition-transform hover:-translate-y-1.5"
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
                <form onSubmit={submit} className="mt-6 space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="c-name" className="text-sm text-foreground/80">
                      {t.contact.formName}
                    </Label>
                    <Input
                      id="c-name"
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
                    className="h-12 w-full rounded-full bg-gold font-semibold text-ink hover:bg-gold-light"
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

            {/* Mapa + info */}
            <Reveal delay={0.12}>
              <div className="flex h-full flex-col gap-5">
                <div className="gold-ring-card flex-1 overflow-hidden rounded-2xl bg-card">
                  <iframe
                    title="Cartagena"
                    src="https://www.google.com/maps?q=Cartagena+de+Indias,+Colombia&z=12&output=embed"
                    className="h-[280px] w-full grayscale-[35%] dark:invert-[88%] dark:hue-rotate-180 dark:contrast-[0.92] lg:h-full lg:min-h-[340px]"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <div className="gold-ring-card rounded-2xl bg-card p-6">
                  <h3 className="flex items-center gap-2.5 font-display text-xl font-semibold">
                    <MapPin className="h-5 w-5 text-gold" aria-hidden />
                    {t.contact.mapTitle}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-foreground/65">{t.contact.mapText}</p>
                  <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm text-foreground/60">
                    <span>{t.contact.location}</span>
                    <span>{t.contact.hours}</span>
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
