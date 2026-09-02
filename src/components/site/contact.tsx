"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MessageCircle, Phone, MapPin, Clock, Instagram, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/lang-provider";
import { SITE, waLink } from "@/lib/site-config";

export function Contact() {
  const { t, lang } = useLang();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!name.trim() || !phone.trim()) {
      toast({ description: t.quoter.errPhone, variant: "destructive" });
      return;
    }
    setSending(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          eventType: "otros",
          message: msg.trim() || null,
          source: "contacto",
        }),
      });
      if (res.ok) {
        toast({ description: t.contact.sent });
        setName("");
        setPhone("");
        setMsg("");
      } else throw new Error();
    } catch {
      toast({ description: t.quoter.error, variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contacto" className="py-20 sm:py-28 bg-[#0e0c09]" aria-label={t.contact.kicker}>
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs tracking-[0.3em] uppercase text-gold">{t.contact.kicker}</p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-semibold">{t.contact.title}</h2>
          <div className="gold-line w-24 mx-auto mt-6" />
          <p className="mt-6 text-foreground/70 leading-relaxed">{t.contact.subtitle}</p>
        </div>

        <div className="mt-12 grid lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {/* Canales */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="gold-ring-card rounded-lg bg-card p-7 flex flex-col"
          >
            <h3 className="font-display text-xl font-semibold">{t.contact.formTitle.split("O ")[1] ? t.contact.formTitle : t.contact.formTitle}</h3>
            <div className="mt-6 space-y-4">
              <a
                href={waLink(lang === "es" ? "¡Hola ENIGMA! Quiero información sobre sus servicios." : "Hi ENIGMA! I'd like info about your services.")}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-lg border border-gold/25 p-4 hover:border-gold hover:bg-gold/5 transition-all group"
              >
                <span className="h-11 w-11 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-[#0b0a08] transition-colors shrink-0">
                  <MessageCircle className="w-5 h-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-medium">{t.contact.whatsapp}</span>
                  <span className="block text-sm text-muted-foreground">{SITE.phone}</span>
                </span>
              </a>

              <a
                href={`tel:${SITE.phoneRaw}`}
                className="flex items-center gap-4 rounded-lg border border-gold/25 p-4 hover:border-gold hover:bg-gold/5 transition-all group"
              >
                <span className="h-11 w-11 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-[#0b0a08] transition-colors shrink-0">
                  <Phone className="w-5 h-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-medium">{t.contact.call}</span>
                  <span className="block text-sm text-muted-foreground">{SITE.phone}</span>
                </span>
              </a>

              <a
                href={SITE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-lg border border-gold/25 p-4 hover:border-gold hover:bg-gold/5 transition-all group"
              >
                <span className="h-11 w-11 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-[#0b0a08] transition-colors shrink-0">
                  <Instagram className="w-5 h-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-medium">{t.contact.follow}</span>
                  <span className="block text-sm text-muted-foreground">@{SITE.instagram}</span>
                </span>
              </a>

              <div className="flex items-center gap-4 rounded-lg border border-gold/25 p-4">
                <span className="h-11 w-11 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center text-gold shrink-0">
                  <MapPin className="w-5 h-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-medium">{t.contact.location}</span>
                  <span className="block text-sm text-muted-foreground">{t.contact.hours}</span>
                </span>
              </div>
            </div>
          </motion.div>

          {/* Formulario corto */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="gold-ring-card rounded-lg bg-card p-7"
          >
            <h3 className="font-display text-xl font-semibold">{t.contact.formTitle}</h3>
            <div className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="c-name">{t.contact.formName} *</Label>
                <Input id="c-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t.quoter.details.namePh} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-phone">{t.contact.formPhone} *</Label>
                <Input id="c-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t.quoter.details.phonePh} inputMode="tel" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="c-msg">{t.contact.formMsg}</Label>
                <Textarea id="c-msg" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={t.quoter.details.messagePh} rows={5} />
              </div>
              <Button
                onClick={send}
                disabled={sending}
                className="w-full h-12 rounded-full bg-gold hover:bg-gold-light text-[#0b0a08] font-semibold"
              >
                {sending ? (
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" aria-hidden />
                ) : (
                  <Send className="w-5 h-5 mr-2" aria-hidden />
                )}
                {t.contact.formSend}
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
