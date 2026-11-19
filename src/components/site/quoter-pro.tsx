"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CalendarDays,
  Check,
  Crown,
  GraduationCap,
  Heart,
  MapPin,
  MessageCircle,
  PartyPopper,
  Send,
  ShieldCheck,
  Sparkles,
  Timer,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { useLang } from "@/components/lang-provider";
import { trackEvent } from "@/lib/meta-pixel";
import { waLink } from "@/lib/site-config";
import { EASE } from "@/components/site/reveal";
import { cn } from "@/lib/utils";
import { SERVICES, pick } from "@/lib/services-data";

const TYPE_ICONS: Record<string, typeof Heart> = {
  bodas: Heart,
  quinceaneras: Crown,
  grados: GraduationCap,
  corporativos: Briefcase,
  fiesta: PartyPopper,
  otros: Sparkles,
};

/** Opciones configurables por servicio (claves de i18n). */
const SERVICE_OPTIONS: Record<string, "sound" | "light" | "fx" | "screen" | "stage" | "hours"> = {
  sonido: "sound",
  iluminacion: "light",
  efectos: "fx",
  pantallas: "screen",
  tarimas: "stage",
  dj: "hours",
};

interface FormData {
  eventType: string;
  date: string;
  schedule: string;
  venue: string;
  guests: number;
  city: string;
  services: string[];
  options: Record<string, string[]>;
  budget: string;
  heard: string;
  notes: string;
  name: string;
  phone: string;
  email: string;
  preferred: string;
}

const initialData: FormData = {
  eventType: "",
  date: "",
  schedule: "",
  venue: "",
  guests: 150,
  city: "",
  services: [],
  options: {},
  budget: "",
  heard: "",
  notes: "",
  name: "",
  phone: "",
  email: "",
  preferred: "",
};

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-4 py-2 text-sm transition-all duration-150 active:scale-95 cursor-pointer",
        active
          ? "border-gold bg-gold font-semibold text-ink shadow-[0_2px_16px_rgba(201,162,39,0.3)]"
          : "border-gold/25 text-foreground/70 hover:border-gold/60 hover:text-gold"
      )}
    >
      {children}
    </button>
  );
}

function toggle(list: string[], v: string) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

function recommend(services: string[], guests: number): "esencial" | "premium" | "signature" {
  const has = (s: string) => services.includes(s);
  if (services.length >= 5 || (has("sonido") && has("iluminacion") && has("efectos")) || guests > 300)
    return "signature";
  if (services.length >= 3 || has("efectos") || has("pantallas") || has("dj")) return "premium";
  return "esencial";
}

export function QuoterPro() {
  const { lang, t } = useLang();
  const params = useSearchParams();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(() => {
    const pre = params.get("servicio");
    const valid = SERVICES.some((s) => s.slug === pre);
    return valid ? { ...initialData, services: [pre!] } : initialData;
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [refCode, setRefCode] = useState<string | null>(null);

  const set = <K extends keyof FormData>(k: K, v: FormData[K]) =>
    setData((d) => ({ ...d, [k]: v }));

  const setOption = (slug: string, value: string) =>
    setData((d) => ({
      ...d,
      options: { ...d.options, [slug]: toggle(d.options[slug] ?? [], value) },
    }));

  const pkg = recommend(data.services, data.guests);
  const pkgName = t.packages[pkg];
  const pkgDesc = t.packages[`${pkg}Desc` as const];

  const stepKeys = t.quoter.steps;
  const progress = ((step + 1) / stepKeys.length) * 100;

  const validate = (): boolean => {
    const errs: string[] = [];
    if (step === 0 && !data.eventType) errs.push("type");
    if (step === 1 && data.guests < 5) errs.push("guests");
    if (step === 2 && data.services.length === 0) errs.push("services");
    if (step === 4) {
      if (!data.name.trim()) errs.push("name");
      if (!data.phone.trim()) errs.push("phone");
    }
    setErrors(errs);
    return errs.length === 0;
  };

  const nextStep = () => {
    if (!validate()) return;
    setStep((s) => Math.min(s + 1, stepKeys.length - 1));
    window.scrollTo({ top: 180, behavior: "smooth" });
  };
  const prevStep = () => {
    setErrors([]);
    setStep((s) => Math.max(s - 1, 0));
  };

  const summaryLines = useMemo(() => {
    const L: string[] = [];
    const q = t.quoter;
    if (data.eventType) L.push(`• ${q.steps[0]}: ${q.types[data.eventType as keyof typeof q.types]}`);
    if (data.date) L.push(`• ${q.date}: ${data.date}`);
    if (data.schedule) L.push(`• ${q.schedule}: ${q.schedules[data.schedule as keyof typeof q.schedules]}`);
    if (data.venue) L.push(`• ${q.venue}: ${q.venues[data.venue as keyof typeof q.venues]}`);
    if (data.guests) L.push(`• ${q.guests}: ${data.guests}`);
    if (data.city) L.push(`• ${q.city}: ${data.city}`);
    if (data.services.length)
      L.push(
        `• ${q.selected}: ${data.services
          .map((s) => pick(SERVICES.find((x) => x.slug === s)!.name, lang))
          .join(", ")}`
      );
    const optLines = data.services
      .map((s) => ({ s, vals: data.options[s] ?? [] }))
      .filter((o) => o.vals.length > 0);
    for (const { s, vals } of optLines)
      L.push(`   - ${pick(SERVICES.find((x) => x.slug === s)!.name, lang)}: ${vals.join(" + ")}`);
    if (data.budget) L.push(`• ${q.budgetTitle}: ${data.budget}`);
    if (data.notes) L.push(`• ${q.notes}: ${data.notes}`);
    if (data.preferred) L.push(`• ${q.preferred}: ${data.preferred}`);
    return L;
  }, [data, lang, t]);

  const whatsappMessage = useMemo(() => {
    const head =
      lang === "es"
        ? `¡Hola ENIGMA! Solicito una cotización (${pkgName}):\n${summaryLines.join("\n")}`
        : `Hi ENIGMA! I'd like a quote (${pkgName}):\n${summaryLines.join("\n")}`;
    return head;
  }, [lang, pkgName, summaryLines]);

  const submit = async () => {
    if (!validate()) return;
    setSending(true);
    try {
      const payload = {
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email.trim() || null,
        eventType: data.eventType,
        guests: String(data.guests),
        eventDate: data.date || null,
        services: JSON.stringify({ list: data.services, options: data.options }),
        package: pkg,
        message: summaryLines.join("\n"),
        source: "cotizador-pro",
      };
      trackEvent("Lead", { content_name: data.eventType || "Cotización Evento", currency: "COP" });
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const lead = await res.json().catch(() => null);
        setRefCode(lead?.id ? `ENIGMA-${String(lead.id).padStart(4, "0")}` : `ENIGMA-${Date.now().toString(36).toUpperCase()}`);
      } else {
        setRefCode(`ENIGMA-${Date.now().toString(36).toUpperCase()}`);
      }
      window.open(waLink(whatsappMessage), "_blank");
    } catch {
      setRefCode(`ENIGMA-${Date.now().toString(36).toUpperCase()}`);
      window.open(waLink(whatsappMessage), "_blank");
    } finally {
      setSending(false);
    }
  };

  /* ---------- Pantalla de éxito ---------- */
  if (refCode) {
    return (
      <div className="container mx-auto flex min-h-[70svh] max-w-2xl flex-col items-center justify-center px-4 py-24 text-center">
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="mb-8 flex h-20 w-20 items-center justify-center rounded-full border border-gold/50 bg-gold/15"
        >
          <Check className="h-10 w-10 text-gold" aria-hidden />
        </motion.div>
        <h2 className="font-display text-3xl font-semibold sm:text-4xl">{t.quoter.sentTitle}</h2>
        <p className="mt-4 leading-relaxed text-foreground/70">{t.quoter.sentText}</p>
        <p className="mt-6 text-sm text-foreground/50">
          {t.quoter.ref}: <span className="font-semibold tracking-widest text-gold">{refCode}</span>
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Button
            asChild
            className="h-12 rounded-full bg-gold px-8 font-semibold text-ink hover:bg-gold-light"
          >
            <a href={waLink(whatsappMessage)} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="mr-1.5 h-4 w-4" aria-hidden />
              {t.quoter.sentWhatsapp}
            </a>
          </Button>
          <Button asChild variant="outline" className="h-12 rounded-full border-gold/40 px-8 text-gold hover:bg-gold/10">
            <Link href="/">{t.quoter.sentHome}</Link>
          </Button>
        </div>
      </div>
    );
  }

  /* ---------- Wizard ---------- */
  return (
    <div className="container mx-auto px-4 pb-24">
      {/* Progreso */}
      <div className="mx-auto max-w-3xl">
        <div className="mb-2 flex items-center justify-between text-xs text-foreground/60">
          <span>
            {t.quoter.step} {step + 1} {t.quoter.of} {stepKeys.length}
          </span>
          <span className="font-medium text-gold">{stepKeys[step]}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-gold/15">
          <motion.div
            className="gold-progress h-full rounded-full"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: EASE }}
          />
        </div>
        <div className="mt-3 hidden justify-between sm:flex">
          {stepKeys.map((s, i) => (
            <button
              key={s}
              onClick={() => i < step && setStep(i)}
              className={cn(
                "flex items-center gap-2 text-xs transition-colors",
                i === step ? "font-semibold text-gold" : i < step ? "text-foreground/60 hover:text-gold" : "text-foreground/35"
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full border text-[10px]",
                  i === step
                    ? "border-gold bg-gold font-bold text-ink"
                    : i < step
                      ? "border-gold/50 text-gold"
                      : "border-gold/20"
                )}
              >
                {i < step ? <Check className="h-3 w-3" aria-hidden /> : i + 1}
              </span>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_340px]">
        {/* Panel principal */}
        <div className="gold-ring-card rounded-2xl bg-card p-6 sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              {/* PASO 1: tipo de evento */}
              {step === 0 && (
                <div>
                  <h2 className="font-display text-2xl font-semibold">{t.quoter.typeTitle}</h2>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {(Object.keys(t.quoter.types) as Array<keyof typeof t.quoter.types>).map((key) => {
                      const Icon = TYPE_ICONS[key] ?? Sparkles;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => set("eventType", key)}
                          className={cn(
                            "group flex items-center gap-4 rounded-xl border p-5 text-left transition-all",
                            data.eventType === key
                              ? "border-gold bg-gold/10 shadow-[0_4px_24px_rgba(201,162,39,0.2)]"
                              : "border-gold/20 bg-background/40 hover:border-gold/50"
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors",
                              data.eventType === key ? "border-gold bg-gold text-ink" : "border-gold/30 text-gold"
                            )}
                          >
                            <Icon className="h-5 w-5" aria-hidden />
                          </span>
                          <span className="font-medium">{t.quoter.types[key]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* PASO 2: detalles */}
              {step === 1 && (
                <div>
                  <h2 className="font-display text-2xl font-semibold">{t.quoter.detailsTitle}</h2>
                  <div className="mt-6 space-y-7">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm text-foreground/80">
                          <CalendarDays className="h-4 w-4 text-gold" aria-hidden />
                          {t.quoter.date} <span className="text-xs text-foreground/40">{t.quoter.dateOptional}</span>
                        </Label>
                        <Input
                          type="date"
                          value={data.date}
                          min={new Date().toISOString().slice(0, 10)}
                          onChange={(e) => set("date", e.target.value)}
                          className="h-11 border-gold/25 bg-background/60"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm text-foreground/80">
                          <MapPin className="h-4 w-4 text-gold" aria-hidden />
                          {t.quoter.city}
                        </Label>
                        <Input
                          value={data.city}
                          onChange={(e) => set("city", e.target.value)}
                          placeholder={t.quoter.cityPh}
                          className="h-11 border-gold/25 bg-background/60"
                        />
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <Label className="text-sm text-foreground/80">{t.quoter.schedule}</Label>
                      <div className="flex flex-wrap gap-2">
                        {(Object.keys(t.quoter.schedules) as Array<keyof typeof t.quoter.schedules>).map((k) => (
                          <Chip key={k} active={data.schedule === k} onClick={() => set("schedule", k)}>
                            {t.quoter.schedules[k]}
                          </Chip>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <Label className="text-sm text-foreground/80">{t.quoter.venue}</Label>
                      <div className="flex flex-wrap gap-2">
                        {(Object.keys(t.quoter.venues) as Array<keyof typeof t.quoter.venues>).map((k) => (
                          <Chip key={k} active={data.venue === k} onClick={() => set("venue", k)}>
                            {t.quoter.venues[k]}
                          </Chip>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label className="flex items-center gap-2 text-sm text-foreground/80">
                        <Users className="h-4 w-4 text-gold" aria-hidden />
                        {t.quoter.guests}
                      </Label>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[data.guests]}
                          min={20}
                          max={500}
                          step={10}
                          onValueChange={([v]) => set("guests", v)}
                          className="flex-1 [&_[data-slot=slider-thumb]]:border-gold [&_[data-slot=slider-range]]:bg-gold"
                        />
                        <span className="w-28 shrink-0 rounded-lg border border-gold/30 bg-gold/10 py-1.5 text-center font-display text-lg font-semibold text-gold">
                          {data.guests}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* PASO 3: servicios */}
              {step === 2 && (
                <div>
                  <h2 className="font-display text-2xl font-semibold">{t.quoter.servicesTitle}</h2>
                  <p className="mt-2 text-sm text-foreground/60">{t.quoter.servicesHint}</p>
                  <div className="mt-6 space-y-4">
                    {SERVICES.map((s) => {
                      const active = data.services.includes(s.slug);
                      const optionKey = SERVICE_OPTIONS[s.slug];
                      return (
                        <div
                          key={s.slug}
                          className={cn(
                            "rounded-xl border transition-all",
                            active ? "border-gold/60 bg-gold/5" : "border-gold/15 bg-background/40"
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => set("services", toggle(data.services, s.slug))}
                            className="flex w-full items-center gap-4 p-4 text-left"
                          >
                            <span
                              className={cn(
                                "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors",
                                active ? "border-gold bg-gold text-ink" : "border-gold/30"
                              )}
                            >
                              {active && <Check className="h-4 w-4" aria-hidden />}
                            </span>
                            <span className="flex-1">
                              <span className="block font-medium">{pick(s.name, lang)}</span>
                              <span className="block text-xs text-foreground/55">{pick(s.tagline, lang)}</span>
                            </span>
                          </button>
                          <AnimatePresence>
                            {active && optionKey && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3, ease: EASE }}
                                className="overflow-hidden"
                              >
                                <div className="border-t border-gold/15 px-4 py-3.5">
                                  <p className="mb-2.5 text-xs uppercase tracking-[0.2em] text-gold/80">
                                    {optionKey === "sound"
                                      ? t.quoter.soundLabel
                                      : optionKey === "light"
                                        ? t.quoter.lightLabel
                                        : optionKey === "fx"
                                          ? t.quoter.fxLabel
                                          : optionKey === "screen"
                                            ? t.quoter.screenSize
                                            : optionKey === "stage"
                                              ? t.quoter.stageLabel
                                              : t.quoter.hours}
                                  </p>
                                  {optionKey === "sound" && (
                                    <div className="flex flex-wrap gap-2">
                                      {t.quoter.soundOptions.map((o) => (
                                        <Chip key={o} active={data.options[s.slug]?.includes(o) ?? false} onClick={() => setOption(s.slug, o)}>
                                          {o}
                                        </Chip>
                                      ))}
                                    </div>
                                  )}
                                  {optionKey === "light" && (
                                    <div className="flex flex-wrap gap-2">
                                      {(Object.keys(t.quoter.lightOptions) as Array<keyof typeof t.quoter.lightOptions>).map((k) => (
                                        <Chip key={k} active={data.options[s.slug]?.includes(t.quoter.lightOptions[k]) ?? false} onClick={() => setOption(s.slug, t.quoter.lightOptions[k])}>
                                          {t.quoter.lightOptions[k]}
                                        </Chip>
                                      ))}
                                    </div>
                                  )}
                                  {optionKey === "fx" && (
                                    <div className="flex flex-wrap gap-2">
                                      {(Object.keys(t.quoter.fxOptions) as Array<keyof typeof t.quoter.fxOptions>).map((k) => (
                                        <Chip key={k} active={data.options[s.slug]?.includes(t.quoter.fxOptions[k]) ?? false} onClick={() => setOption(s.slug, t.quoter.fxOptions[k])}>
                                          {t.quoter.fxOptions[k]}
                                        </Chip>
                                      ))}
                                    </div>
                                  )}
                                  {optionKey === "screen" && (
                                    <div className="flex flex-wrap gap-2">
                                      {t.quoter.screenOptions.map((o) => (
                                        <Chip key={o} active={data.options[s.slug]?.includes(o) ?? false} onClick={() => setOption(s.slug, o)}>
                                          {o}
                                        </Chip>
                                      ))}
                                    </div>
                                  )}
                                  {optionKey === "stage" && (
                                    <div className="flex flex-wrap gap-2">
                                      {t.quoter.stageOptions.map((o) => (
                                        <Chip key={o} active={data.options[s.slug]?.includes(o) ?? false} onClick={() => setOption(s.slug, o)}>
                                          {o}
                                        </Chip>
                                      ))}
                                    </div>
                                  )}
                                  {optionKey === "hours" && (
                                    <div className="flex flex-wrap gap-2">
                                      {t.quoter.hoursOptions.map((o) => (
                                        <Chip key={o} active={data.options[s.slug]?.includes(o) ?? false} onClick={() => setOption(s.slug, o)}>
                                          {o}
                                        </Chip>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* PASO 4: preferencias */}
              {step === 3 && (
                <div>
                  <h2 className="font-display text-2xl font-semibold">{stepKeys[3]}</h2>
                  <div className="mt-6 space-y-7">
                    <div className="space-y-2.5">
                      <Label className="text-sm text-foreground/80">
                        {t.quoter.budgetTitle} <span className="text-xs text-foreground/40">{t.quoter.budgetOptional}</span>
                      </Label>
                      <div className="flex flex-wrap gap-2">
                        {t.quoter.budgetOptions.map((o) => (
                          <Chip key={o} active={data.budget === o} onClick={() => set("budget", data.budget === o ? "" : o)}>
                            {o}
                          </Chip>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2.5">
                      <Label className="text-sm text-foreground/80">{t.quoter.heard}</Label>
                      <div className="flex flex-wrap gap-2">
                        {t.quoter.heardOptions.map((o) => (
                          <Chip key={o} active={data.heard === o} onClick={() => set("heard", data.heard === o ? "" : o)}>
                            {o}
                          </Chip>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm text-foreground/80">{t.quoter.notes}</Label>
                      <Textarea
                        value={data.notes}
                        onChange={(e) => set("notes", e.target.value)}
                        placeholder={t.quoter.notesPh}
                        rows={4}
                        className="border-gold/25 bg-background/60"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* PASO 5: contacto */}
              {step === 4 && (
                <div>
                  <h2 className="font-display text-2xl font-semibold">{t.quoter.contactTitle}</h2>
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2 sm:col-span-2">
                      <Label className="text-sm text-foreground/80">{t.quoter.name}</Label>
                      <Input
                        value={data.name}
                        onChange={(e) => set("name", e.target.value)}
                        placeholder={t.quoter.namePh}
                        className="h-11 border-gold/25 bg-background/60"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm text-foreground/80">{t.quoter.phone}</Label>
                      <Input
                        value={data.phone}
                        onChange={(e) => set("phone", e.target.value)}
                        placeholder={t.quoter.phonePh}
                        className="h-11 border-gold/25 bg-background/60"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm text-foreground/80">{t.quoter.email}</Label>
                      <Input
                        type="email"
                        value={data.email}
                        onChange={(e) => set("email", e.target.value)}
                        placeholder={t.quoter.emailPh}
                        className="h-11 border-gold/25 bg-background/60"
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label className="text-sm text-foreground/80">{t.quoter.preferred}</Label>
                      <div className="flex flex-wrap gap-2">
                        {t.quoter.preferredOptions.map((o) => (
                          <Chip key={o} active={data.preferred === o} onClick={() => set("preferred", o)}>
                            {o}
                          </Chip>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-xl border border-gold/20 bg-background/60 p-5 sm:col-span-2">
                      <p className="mb-3 text-xs font-medium uppercase tracking-[0.24em] text-gold">{t.quoter.summary}</p>
                      <ul className="space-y-1.5 text-sm text-foreground/70">
                        {summaryLines.map((l, i) => (
                          <li key={i}>{l}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* Errores */}
              {errors.length > 0 && (
                <p className="mt-5 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
                  {errors.includes("name")
                    ? t.quoter.errName
                    : errors.includes("phone")
                      ? t.quoter.errPhone
                      : errors.includes("services")
                        ? t.quoter.errServices
                        : errors.includes("guests")
                          ? t.quoter.errGuests
                          : t.quoter.errName}
                </p>
              )}

              {/* Navegación */}
              <div className="mt-8 flex items-center justify-between">
                <Button
                  variant="ghost"
                  onClick={prevStep}
                  disabled={step === 0}
                  className="rounded-full text-foreground/60 hover:text-gold"
                >
                  <ArrowLeft className="mr-1 h-4 w-4" aria-hidden />
                  {t.quoter.back}
                </Button>
                {step < stepKeys.length - 1 ? (
                  <Button
                    onClick={nextStep}
                    className="h-11 rounded-full bg-gold px-7 font-semibold text-ink shadow-[0_2px_16px_rgba(201,162,39,0.3)] transition-all duration-150 hover:bg-gold-light active:scale-[0.98]"
                  >
                    {t.quoter.next}
                    <ArrowRight className="ml-1 h-4 w-4" aria-hidden />
                  </Button>
                ) : (
                  <Button
                    onClick={submit}
                    disabled={sending}
                    className="h-11 rounded-full bg-gold px-6 font-semibold text-ink shadow-[0_2px_16px_rgba(201,162,39,0.3)] transition-all duration-150 hover:bg-gold-light active:scale-[0.98]"
                  >
                    {sending ? (
                      t.quoter.sending
                    ) : (
                      <>
                        <Send className="mr-1.5 h-4 w-4" aria-hidden />
                        {t.quoter.sendWhatsapp}
                      </>
                    )}
                  </Button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Resumen lateral */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="gold-ring-card rounded-2xl bg-card p-6">
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-gold">{t.quoter.recommended}</p>
            <AnimatePresence mode="wait">
              <motion.div
                key={pkg}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
              >
                <h3 className="mt-2 font-display text-2xl font-semibold text-gradient-gold">{pkgName}</h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/65">{pkgDesc}</p>
              </motion.div>
            </AnimatePresence>
            <div className="my-5 h-px bg-gold/15" />
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-gold">{t.quoter.selected}</p>
            {data.services.length === 0 ? (
              <p className="mt-2 text-sm italic text-foreground/45">{t.quoter.none}</p>
            ) : (
              <ul className="mt-2.5 space-y-2">
                {data.services.map((s) => (
                  <li key={s} className="flex items-start justify-between gap-3 text-sm">
                    <span className="text-foreground/80">{pick(SERVICES.find((x) => x.slug === s)!.name, lang)}</span>
                    {data.options[s]?.length ? (
                      <span className="text-right text-xs text-gold/80">{data.options[s].join(" · ")}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
            <div className="my-5 h-px bg-gold/15" />
            <ul className="space-y-2.5 text-xs text-foreground/60">
              <li className="flex items-center gap-2">
                <Timer className="h-3.5 w-3.5 text-gold" aria-hidden />
                {t.quoter.trust1}
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-gold" aria-hidden />
                {t.quoter.trust2}
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden />
                {t.quoter.trust3}
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
