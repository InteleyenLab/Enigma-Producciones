"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Plus,
  MessageCircle,
  Search,
  ChevronRight,
  ChevronLeft,
  Bell,
  History,
  X,
  Send,
  FileText,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cop, quoteTotals, parseItems, quoteNumberLabel } from "@/lib/quote";
import { authFetch, withInternalSession } from "@/lib/interno-client";
import { formatClientName } from "@/lib/client-utils";
import type { ClientCrmRecord, CrmStageKey } from "@/lib/crm-service";

interface CrmPipelineProps {
  quotes: Array<{
    id: string;
    number: number;
    clientCode: string;
    clientName: string;
    clientPhone?: string | null;
    eventType?: string | null;
    eventDate: string;
    venue: string;
    status: string;
    items: string;
    extras: string;
    createdAt: string;
    dueDate?: string | null;
  }>;
  clients: Array<{
    id: string;
    code: string;
    name: string;
    phone?: string | null;
    email?: string | null;
    createdAt: string;
  }>;
  initialCrmRecords?: Record<string, ClientCrmRecord>;
  ivaRate: number;
  sessionToken?: string;
}

interface PipelineCardItem {
  clientId: string;
  clientCode: string;
  clientName: string;
  phone: string;
  email: string;
  stage: CrmStageKey;
  latestQuoteId: string | null;
  latestQuoteNumber: number | null;
  subtitle: string;
  eventDate: string;
  totalCop: number;
  interactionsCount: number;
  pendingRemindersCount: number;
}

const STAGES: Array<{
  key: CrmStageKey;
  title: string;
  description: string;
  badgeCls: string;
  headerBorderCls: string;
}> = [
  {
    key: "prospecto",
    title: "1. Prospectos",
    description: "Contactos iniciales sin propuesta",
    badgeCls:
      "bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/30",
    headerBorderCls: "border-t-4 border-t-slate-500",
  },
  {
    key: "borrador",
    title: "2. En Propuesta",
    description: "Cotización en preparación",
    badgeCls:
      "bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30",
    headerBorderCls: "border-t-4 border-t-amber-500",
  },
  {
    key: "enviada",
    title: "3. En Negociación",
    description: "Propuesta enviada al cliente",
    badgeCls:
      "bg-blue-500/15 text-blue-800 dark:text-blue-300 border border-blue-500/30",
    headerBorderCls: "border-t-4 border-t-blue-600",
  },
  {
    key: "aprobada",
    title: "4. Cierre Ganado",
    description: "Evento confirmado en firme",
    badgeCls:
      "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30",
    headerBorderCls: "border-t-4 border-t-emerald-600",
  },
  {
    key: "rechazada",
    title: "5. No Concretado",
    description: "Declinado o postergado",
    badgeCls:
      "bg-red-500/15 text-red-800 dark:text-red-300 border border-red-500/30",
    headerBorderCls: "border-t-4 border-t-red-500",
  },
];

const STAGE_ORDER: CrmStageKey[] = [
  "prospecto",
  "borrador",
  "enviada",
  "aprobada",
  "rechazada",
];

export function CrmPipeline({
  quotes,
  clients,
  initialCrmRecords = {},
  ivaRate,
  sessionToken,
}: CrmPipelineProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [crmMap, setCrmMap] =
    useState<Record<string, ClientCrmRecord>>(initialCrmRecords);
  const [search, setSearch] = useState("");
  const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<CrmStageKey | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  // Construir tarjetas unificadas del Pipeline de Clientes
  const allCards = useMemo<PipelineCardItem[]>(() => {
    const quotesWithTotals = quotes.map((q) => {
      const itemsTot = quoteTotals(parseItems(q.items), ivaRate);
      const extrasTot = quoteTotals(parseItems(q.extras), ivaRate);
      return {
        ...q,
        totalCop: itemsTot.total + extrasTot.total,
      };
    });

    // Asegurar que cada cliente (y cualquier cotización cuyo cliente no esté en la tabla Client) tenga tarjeta
    const clientList = [...clients];
    const knownCodes = new Set(clientList.map((c) => c.code));
    for (const q of quotesWithTotals) {
      if (q.clientCode && !knownCodes.has(q.clientCode)) {
        knownCodes.add(q.clientCode);
        clientList.push({
          id: `virtual_${q.clientCode}`,
          code: q.clientCode,
          name: q.clientName,
          phone: q.clientPhone || "",
          email: "",
          createdAt: q.createdAt,
        });
      }
    }

    return clientList.map((cl) => {
      const clQuotes = quotesWithTotals.filter(
        (q) =>
          (q.clientCode && q.clientCode === cl.code) ||
          q.clientName.trim().toLowerCase() === cl.name.trim().toLowerCase()
      );
      const latestQuote = clQuotes[0] || null;
      const crmRec = crmMap[cl.id];

      // Etapa: priorizar etapa guardada en CRM o derivar del estado de la última cotización
      let resolvedStage: CrmStageKey = "prospecto";
      if (crmRec?.stage) {
        resolvedStage = crmRec.stage;
      } else if (latestQuote) {
        const st = latestQuote.status as CrmStageKey;
        if (STAGE_ORDER.includes(st)) resolvedStage = st;
      }

      const totalCop =
        clQuotes.reduce((sum, q) => sum + q.totalCop, 0) ||
        crmRec?.estimatedValueCop ||
        0;

      const interactionsCount = crmRec?.interactions?.length || 0;
      const pendingRemindersCount = (crmRec?.reminders || []).filter(
        (r) => !r.completed
      ).length;

      return {
        clientId: cl.id,
        clientCode: cl.code,
        clientName: cl.name,
        phone: cl.phone || latestQuote?.clientPhone || "",
        email: cl.email || "",
        stage: resolvedStage,
        latestQuoteId: latestQuote?.id || null,
        latestQuoteNumber: latestQuote?.number || null,
        subtitle: latestQuote
          ? `${latestQuote.eventType || "Evento"} · ${latestQuote.venue}`
          : crmRec?.notes || "Prospecto directo en Cartagena",
        eventDate: latestQuote?.eventDate || "",
        totalCop,
        interactionsCount,
        pendingRemindersCount,
      };
    });
  }, [clients, quotes, crmMap, ivaRate]);

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allCards;
    return allCards.filter(
      (c) =>
        c.clientName.toLowerCase().includes(q) ||
        c.clientCode.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        (c.latestQuoteNumber && String(c.latestQuoteNumber).includes(q))
    );
  }, [allCards, search]);

  async function moveCardStage(card: PipelineCardItem, nextStage: CrmStageKey) {
    if (card.stage === nextStage) return;

    // Actualización optimista inmediata para animación fluida
    setCrmMap((prev) => {
      const existing = prev[card.clientId] || {
        clientId: card.clientId,
        clientCode: card.clientCode,
        stage: nextStage,
        estimatedValueCop: card.totalCop,
        assignedUsername: "enigma",
        assignedName: "Carlos Antonio Puello Castellón",
        notes: "",
        interactions: [],
        reminders: [],
        updatedAtIso: new Date().toISOString(),
      };
      return {
        ...prev,
        [card.clientId]: {
          ...existing,
          stage: nextStage,
          updatedAtIso: new Date().toISOString(),
        },
      };
    });

    try {
      const r = await authFetch("/api/interno/crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "move_stage",
          clientId: card.clientId,
          clientCode: card.clientCode,
          stage: nextStage,
          quoteId: card.latestQuoteId,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.record) {
        setCrmMap((prev) => ({ ...prev, [card.clientId]: d.record }));
      }
      const stageInfo = STAGES.find((s) => s.key === nextStage);
      toast({
        title: `${formatClientName(card.clientName)} → ${
          stageInfo?.title || nextStage
        }`,
      });
      router.refresh();
    } catch {
      toast({
        title: "Error al actualizar la etapa del cliente",
        variant: "destructive",
      });
    }
  }

  const totalNegotiationCop = useMemo(
    () =>
      filteredCards
        .filter((c) => c.stage === "borrador" || c.stage === "enviada")
        .reduce((s, c) => s + c.totalCop, 0),
    [filteredCards]
  );

  const totalWonCop = useMemo(
    () =>
      filteredCards
        .filter((c) => c.stage === "aprobada")
        .reduce((s, c) => s + c.totalCop, 0),
    [filteredCards]
  );

  const totalPendingReminders = useMemo(() => {
    return Object.values(crmMap).reduce(
      (acc, rec) =>
        acc + (rec.reminders || []).filter((r) => !r.completed).length,
      0
    );
  }, [crmMap]);

  const activeClientCard = useMemo(
    () => allCards.find((c) => c.clientId === selectedClientId) || null,
    [allCards, selectedClientId]
  );

  return (
    <div className="space-y-6">
      {/* ─── KPIs Superiores del CRM ──────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 shadow-2xs">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            Pipeline en Negociación
          </span>
          <p className="mt-1 font-mono text-xl font-extrabold text-[var(--primary,#1d4ed8)]">
            ${cop(totalNegotiationCop)} COP
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Clientes en propuesta o negociación activa
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 shadow-2xs">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            Cierres Ganados
          </span>
          <p className="mt-1 font-mono text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
            ${cop(totalWonCop)} COP
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            {filteredCards.filter((c) => c.stage === "aprobada").length} clientes cerrados
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 shadow-2xs">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            Recordatorios Activos
          </span>
          <p className="mt-1 font-mono text-xl font-extrabold text-amber-700 dark:text-amber-400">
            {totalPendingReminders} pendientes
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Tareas de seguimiento comercial
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 shadow-2xs">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            Total Cartera CRM
          </span>
          <p className="mt-1 font-mono text-xl font-extrabold text-[var(--text-main)]">
            {allCards.length} clientes
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Arrastra tarjetas o usa las flechas de etapa
          </p>
        </div>
      </div>

      {/* ─── Barra de Búsqueda y Acciones ─────────────────────────────── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 shadow-2xs">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar en el pipeline por cliente, código CL-XXXX, lugar o # cotización..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] pl-10 pr-4 py-2 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--primary,#1d4ed8)] transition"
          />
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={withInternalSession(
              "/interno/dashboard?tab=clientes",
              sessionToken
            )}
            className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3.5 py-2 text-xs font-bold text-[var(--text-main)] hover:bg-[var(--card-hover)] transition"
          >
            <Users className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <span>Directorio de Clientes</span>
          </Link>

          <Link
            href={withInternalSession("/interno/cotizaciones/nueva", sessionToken)}
            className="flex items-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-4 py-2 text-xs font-bold text-white shadow-xs transition"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Nueva Cotización</span>
          </Link>
        </div>
      </div>

      {/* ─── Tablero Kanban con Animaciones Dinámicas (motion/react) ──── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-start">
        {STAGES.map((stageCol) => {
          const stageCards = filteredCards.filter(
            (c) => c.stage === stageCol.key
          );
          const isDropTarget = dragOverStage === stageCol.key;

          return (
            <div
              key={stageCol.key}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverStage(stageCol.key);
              }}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverStage(null);
                if (draggingCardId) {
                  const found = allCards.find(
                    (c) => c.clientId === draggingCardId
                  );
                  if (found) moveCardStage(found, stageCol.key);
                }
                setDraggingCardId(null);
              }}
              className={`rounded-2xl border bg-[var(--surface-bg)] p-3 space-y-3 transition-colors ${
                stageCol.headerBorderCls
              } ${
                isDropTarget
                  ? "border-[var(--primary,#1d4ed8)] ring-2 ring-blue-500/30"
                  : "border-[var(--border-subtle)]"
              }`}
            >
              {/* Cabecera de Etapa */}
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5 px-1">
                <div>
                  <h3 className="text-xs font-extrabold text-[var(--text-main)]">
                    {stageCol.title}
                  </h3>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    {stageCol.description}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${stageCol.badgeCls}`}
                >
                  {stageCards.length}
                </span>
              </div>

              {/* Contenedor Animado de Tarjetas */}
              <div className="space-y-2.5 min-h-[340px]">
                <AnimatePresence mode="popLayout">
                  {stageCards.length === 0 ? (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="rounded-xl border border-dashed border-[var(--border-subtle)] p-6 text-center text-[11px] text-[var(--text-muted)]"
                    >
                      Arrastra un cliente aquí
                    </motion.div>
                  ) : (
                    stageCards.map((card) => {
                      const stageIdx = STAGE_ORDER.indexOf(card.stage);
                      const prevStage =
                        stageIdx > 0 ? STAGE_ORDER[stageIdx - 1] : null;
                      const nextStage =
                        stageIdx < STAGE_ORDER.length - 1
                          ? STAGE_ORDER[stageIdx + 1]
                          : null;

                      return (
                        <motion.div
                          key={card.clientId}
                          layout
                          initial={{ opacity: 0, scale: 0.94, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.92, y: -8 }}
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 28,
                          }}
                          draggable
                          onDragStart={() => setDraggingCardId(card.clientId)}
                          onDragEnd={() => {
                            setDraggingCardId(null);
                            setDragOverStage(null);
                          }}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-3 shadow-2xs hover:border-[var(--primary,#1d4ed8)] transition cursor-grab active:cursor-grabbing space-y-2.5"
                        >
                          {/* Fila superior: Código + Controles de movimiento de etapa */}
                          <div className="flex items-center justify-between gap-1">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[10px] font-extrabold text-[var(--primary,#1d4ed8)]">
                                {card.clientCode}
                              </span>
                              {card.latestQuoteNumber && (
                                <span className="rounded bg-[var(--surface-bg)] border border-[var(--border-subtle)] px-1.5 py-0.2 font-mono text-[9px] font-bold text-[var(--text-main)]">
                                  {quoteNumberLabel(card.latestQuoteNumber)}
                                </span>
                              )}
                            </div>

                            {/* Botones rápidos para mover de etapa con animación */}
                            <div className="flex items-center gap-0.5">
                              {prevStage && (
                                <button
                                  type="button"
                                  onClick={() => moveCardStage(card, prevStage)}
                                  className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--surface-bg)] hover:text-[var(--text-main)] transition cursor-pointer"
                                  title="Mover a etapa anterior"
                                >
                                  <ChevronLeft className="h-3.5 w-3.5" />
                                </button>
                              )}
                              {nextStage && (
                                <button
                                  type="button"
                                  onClick={() => moveCardStage(card, nextStage)}
                                  className="rounded p-1 text-[var(--text-muted)] hover:bg-[var(--surface-bg)] hover:text-[var(--primary,#1d4ed8)] transition cursor-pointer"
                                  title="Avanzar a siguiente etapa"
                                >
                                  <ChevronRight className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Nombre del Cliente y Evento */}
                          <div>
                            <p className="font-bold text-xs text-[var(--text-main)] line-clamp-1">
                              {formatClientName(card.clientName)}
                            </p>
                            <p className="text-[10px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                              {card.subtitle}
                            </p>
                          </div>

                          {/* Inversión + Indicadores CRM */}
                          <div className="pt-1.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-[10px]">
                            <span className="font-mono font-extrabold text-[var(--text-main)]">
                              {card.totalCop > 0
                                ? `$${cop(card.totalCop)}`
                                : "Por cotizar"}
                            </span>
                            <div className="flex items-center gap-2 text-[var(--text-muted)]">
                              <span
                                className="inline-flex items-center gap-0.5"
                                title="Interacciones registradas"
                              >
                                <History className="h-3 w-3" />
                                {card.interactionsCount}
                              </span>
                              {card.pendingRemindersCount > 0 && (
                                <span
                                  className="inline-flex items-center gap-0.5 font-bold text-amber-600 dark:text-amber-400"
                                  title="Recordatorios pendientes"
                                >
                                  <Bell className="h-3 w-3" />
                                  {card.pendingRemindersCount}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Acciones: Abrir Ficha CRM + Cotización / WhatsApp */}
                          <div className="pt-1 flex items-center justify-between gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedClientId(card.clientId)}
                              className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] hover:bg-[var(--card-hover)] px-2.5 py-1.5 text-[10px] font-bold text-[var(--text-main)] transition cursor-pointer text-center"
                            >
                              Ficha CRM & Notas
                            </button>

                            {card.latestQuoteId ? (
                              <Link
                                href={withInternalSession(
                                  `/interno/cotizaciones/${card.latestQuoteId}`,
                                  sessionToken
                                )}
                                className="rounded-lg bg-blue-600/12 border border-blue-500/25 px-2.5 py-1.5 text-[10px] font-bold text-[var(--primary,#1d4ed8)] hover:bg-blue-600/20 transition"
                              >
                                Propuesta
                              </Link>
                            ) : (
                              <Link
                                href={withInternalSession(
                                  `/interno/cotizaciones/nueva?client=${encodeURIComponent(
                                    card.clientName
                                  )}`,
                                  sessionToken
                                )}
                                className="rounded-lg bg-[var(--primary,#1d4ed8)] px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-[var(--primary-hover,#1e40af)] transition"
                              >
                                Cotizar
                              </Link>
                            )}
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── Drawer / Modal de Ficha CRM del Cliente (Estilo EspoCRM) ─── */}
      {activeClientCard && (
        <ClientCrmDrawer
          card={activeClientCard}
          record={
            crmMap[activeClientCard.clientId] || {
              clientId: activeClientCard.clientId,
              clientCode: activeClientCard.clientCode,
              stage: activeClientCard.stage,
              estimatedValueCop: activeClientCard.totalCop,
              assignedUsername: "enigma",
              assignedName: "Carlos Antonio Puello Castellón",
              notes: "",
              interactions: [],
              reminders: [],
              updatedAtIso: new Date().toISOString(),
            }
          }
          onClose={() => setSelectedClientId(null)}
          onStageChange={(nextStage) => moveCardStage(activeClientCard, nextStage)}
          onRecordUpdated={(updated) => {
            setCrmMap((prev) => ({
              ...prev,
              [activeClientCard.clientId]: updated,
            }));
            router.refresh();
          }}
          sessionToken={sessionToken}
        />
      )}
    </div>
  );
}

function ClientCrmDrawer({
  card,
  record,
  onClose,
  onStageChange,
  onRecordUpdated,
  sessionToken,
}: {
  card: PipelineCardItem;
  record: ClientCrmRecord;
  onClose: () => void;
  onStageChange: (stage: CrmStageKey) => void;
  onRecordUpdated: (rec: ClientCrmRecord) => void;
  sessionToken?: string;
}) {
  const { toast } = useToast();
  const [interactionType, setInteractionType] = useState<
    "whatsapp" | "llamada" | "reunion" | "nota"
  >("whatsapp");
  const [interactionSummary, setInteractionSummary] = useState("");
  const [reminderTitle, setReminderTitle] = useState("");
  const [reminderDate, setReminderDate] = useState("");
  const [reminderTime, setReminderTime] = useState("10:00");
  const [busy, setBusy] = useState(false);

  async function handleAddInteraction(e: React.FormEvent) {
    e.preventDefault();
    if (!interactionSummary.trim()) return;
    setBusy(true);
    try {
      const r = await authFetch("/api/interno/crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_interaction",
          clientId: card.clientId,
          clientCode: card.clientCode,
          type: interactionType,
          summary: interactionSummary.trim(),
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.record) throw new Error();
      onRecordUpdated(d.record);
      setInteractionSummary("");
      toast({ title: "Interacción registrada en el historial del cliente" });
    } catch {
      toast({
        title: "No se pudo guardar la interacción",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleAddReminder(e: React.FormEvent) {
    e.preventDefault();
    if (!reminderTitle.trim() || !reminderDate) return;
    setBusy(true);
    try {
      const r = await authFetch("/api/interno/crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_reminder",
          clientId: card.clientId,
          clientCode: card.clientCode,
          clientName: card.clientName,
          title: reminderTitle.trim(),
          dueDateIso: reminderDate,
          dueTime: reminderTime,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.record) throw new Error();
      onRecordUpdated(d.record);
      setReminderTitle("");
      setReminderDate("");
      toast({
        title: "Recordatorio programado",
        description: "Aparecerá también en el Centro de Notificaciones.",
      });
    } catch {
      toast({
        title: "No se pudo programar el recordatorio",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleReminder(reminderId: string) {
    try {
      const r = await authFetch("/api/interno/crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_reminder",
          clientId: card.clientId,
          reminderId,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.record) {
        onRecordUpdated(d.record);
      }
    } catch {}
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-[var(--border-subtle)] bg-[var(--card)] shadow-2xl overflow-y-auto">
        {/* Cabecera de la Ficha CRM */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--card)] px-6 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-blue-600/12 border border-blue-500/25 px-2 py-0.5 font-mono text-xs font-extrabold text-[var(--primary,#1d4ed8)]">
                {card.clientCode}
              </span>
              <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                {formatClientName(card.clientName)}
              </h2>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {card.subtitle} · Volumen estimado: ${cop(card.totalCop)} COP
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border-subtle)] p-2 text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* 1. Estado de la Negociación y Contacto Directo */}
          <div className="grid gap-4 sm:grid-cols-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4">
            <div>
              <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Etapa de la Negociación (Pipeline)
              </label>
              <select
                value={card.stage}
                onChange={(e) => onStageChange(e.target.value as CrmStageKey)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3 py-2 text-xs font-bold text-[var(--text-main)] outline-none"
              >
                {STAGES.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col justify-end gap-2">
              <div className="flex items-center gap-2">
                {card.phone && (
                  <a
                    href={`https://wa.me/${card.phone.replace(/[^\d]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                )}
                {card.latestQuoteId && (
                  <Link
                    href={withInternalSession(
                      `/interno/cotizaciones/${card.latestQuoteId}`,
                      sessionToken
                    )}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] px-3 py-2 text-xs font-bold text-white hover:bg-[var(--primary-hover,#1e40af)] transition"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Ver Cotización</span>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* 2. Programar Recordatorio Comercial */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4 space-y-3">
            <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--text-main)]">
              <Bell className="h-4 w-4 text-amber-600" />
              Recordatorios de Seguimiento Comercial
            </h3>

            <form
              onSubmit={handleAddReminder}
              className="grid gap-2 sm:grid-cols-[1fr_140px_100px_auto]"
            >
              <input
                type="text"
                value={reminderTitle}
                onChange={(e) => setReminderTitle(e.target.value)}
                placeholder="Ej: Llamar para confirmar anticipo del 50%..."
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3 py-2 text-xs text-[var(--text-main)] outline-none"
                required
              />
              <input
                type="date"
                value={reminderDate}
                onChange={(e) => setReminderDate(e.target.value)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3 py-2 text-xs text-[var(--text-main)] outline-none"
                required
              />
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-2.5 py-2 text-xs text-[var(--text-main)] outline-none"
              />
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-[var(--primary,#1d4ed8)] px-3.5 py-2 text-xs font-bold text-white hover:bg-[var(--primary-hover,#1e40af)] transition cursor-pointer"
              >
                Agendar
              </button>
            </form>

            {record.reminders && record.reminders.length > 0 && (
              <div className="space-y-2 pt-2">
                {record.reminders.map((rem) => (
                  <div
                    key={rem.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-2.5 text-xs ${
                      rem.completed
                        ? "border-[var(--border-subtle)] bg-[var(--card)] opacity-60 line-through"
                        : "border-amber-500/40 bg-amber-500/8"
                    }`}
                  >
                    <label className="flex items-center gap-2 cursor-pointer font-semibold text-[var(--text-main)]">
                      <input
                        type="checkbox"
                        checked={rem.completed}
                        onChange={() => handleToggleReminder(rem.id)}
                        className="rounded accent-emerald-600 h-4 w-4"
                      />
                      <span>{rem.title}</span>
                    </label>
                    <span className="font-mono text-[11px] font-bold text-[var(--text-muted)] shrink-0">
                      {rem.dueDateIso} {rem.dueTime || ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3. Historial de Interacciones con el Cliente */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4 space-y-4">
            <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[var(--text-main)]">
              <History className="h-4 w-4 text-[var(--primary,#1d4ed8)]" />
              Bitácora e Historial de Interacciones
            </h3>

            <form onSubmit={handleAddInteraction} className="space-y-2.5">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "whatsapp", label: "WhatsApp" },
                    { id: "llamada", label: "Llamada Telefónica" },
                    { id: "reunion", label: "Reunión / Visita Técnica" },
                    { id: "nota", label: "Nota Interna" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setInteractionType(t.id)}
                    className={`rounded-lg px-3 py-1 text-xs font-bold transition cursor-pointer ${
                      interactionType === t.id
                        ? "bg-[var(--primary,#1d4ed8)] text-white"
                        : "bg-[var(--card)] text-[var(--text-muted)] border border-[var(--border-subtle)]"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={interactionSummary}
                  onChange={(e) => setInteractionSummary(e.target.value)}
                  placeholder="Describe el acuerdo, ajuste de equipos o respuesta del cliente..."
                  className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3.5 py-2 text-xs text-[var(--text-main)] outline-none"
                  required
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Registrar</span>
                </button>
              </div>
            </form>

            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {(!record.interactions || record.interactions.length === 0) ? (
                <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                  Aún no hay interacciones registradas para este cliente.
                </p>
              ) : (
                record.interactions.map((int) => (
                  <div
                    key={int.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                      <span className="rounded bg-blue-600/10 px-2 py-0.5 font-extrabold uppercase text-[var(--primary,#1d4ed8)]">
                        {int.type}
                      </span>
                      <span className="font-mono">
                        {int.authorName} · {int.createdAtLabel}
                      </span>
                    </div>
                    <p className="text-[var(--text-main)] font-medium pt-1">
                      {int.summary}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
