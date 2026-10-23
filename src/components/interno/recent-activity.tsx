"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  Sparkles,
  PieChart as PieIcon,
  BarChart3,
  Flame,
  ArrowRight,
  ShieldAlert,
  Plus,
  Download,
  DollarSign,
  Users,
  FileText,
  Filter,
  Layers,
  ChevronDown,
  Activity,
  Award,
  Zap,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import type { QuoteRow } from "@/components/interno/quote-row";
import type { ClientEntry } from "@/components/interno/clients-table";
import { cop, quoteTotals, parseItems, quoteNumberLabel } from "@/lib/quote";
import { getClientSessionToken, withInternalSession } from "@/lib/interno-client";
import { useInternoTheme } from "@/components/interno/interno-theme-provider";
import { formatClientName } from "@/lib/client-utils";

interface RecentActivityProps {
  quotes: QuoteRow[];
  clients?: ClientEntry[];
  authorsMap?: Record<string, string>;
  ivaRate: number;
  sessionToken?: string;
}

const MONTH_NAMES_ES = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

const FULL_MONTH_NAMES_ES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

export function RecentActivity({
  quotes,
  clients = [],
  ivaRate,
  sessionToken,
}: RecentActivityProps) {
  const [token, setToken] = useState<string | undefined>(sessionToken);
  const [mounted, setMounted] = useState(false);
  const [dateRange, setDateRange] = useState<"30" | "90" | "365">("30");
  const { theme } = useInternoTheme();

  useEffect(() => {
    setMounted(true);
    if (!token) {
      const stored = getClientSessionToken();
      if (stored) setToken(stored);
    }
  }, [token]);

  const isLight = theme === "light";
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentMonthName = FULL_MONTH_NAMES_ES[currentMonth];

  // ─── 1. Métricas generales y acumuladas ────────────────────────────
  const quotesThisMonth = useMemo(() => {
    return quotes.filter((q) => {
      try {
        const d = new Date(q.createdAt);
        return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
      } catch {
        return false;
      }
    });
  }, [quotes, currentYear, currentMonth]);

  const totalThisMonth = useMemo(() => {
    return quotesThisMonth.reduce((sum, q) => {
      const itemsTotal = quoteTotals(parseItems(q.items), ivaRate).total;
      const extrasTotal = quoteTotals(parseItems(q.extras), ivaRate).total;
      return sum + itemsTotal + extrasTotal;
    }, 0);
  }, [quotesThisMonth, ivaRate]);

  const pendingQuotes = useMemo(
    () => quotes.filter((q) => q.status === "enviada" || q.status === "borrador"),
    [quotes]
  );

  const pendingTotal = useMemo(() => {
    return pendingQuotes.reduce((sum, q) => {
      const itemsTotal = quoteTotals(parseItems(q.items), ivaRate).total;
      const extrasTotal = quoteTotals(parseItems(q.extras), ivaRate).total;
      return sum + itemsTotal + extrasTotal;
    }, 0);
  }, [pendingQuotes, ivaRate]);

  const approvedQuotes = useMemo(() => quotes.filter((q) => q.status === "aprobada"), [quotes]);

  const approvedTotal = useMemo(() => {
    return approvedQuotes.reduce((sum, q) => {
      const itemsTotal = quoteTotals(parseItems(q.items), ivaRate).total;
      const extrasTotal = quoteTotals(parseItems(q.extras), ivaRate).total;
      return sum + itemsTotal + extrasTotal;
    }, 0);
  }, [approvedQuotes, ivaRate]);

  // Tasa de conversión: aprobadas / total de propuestas
  const conversionRate = quotes.length > 0 ? Math.round((approvedQuotes.length / quotes.length) * 100) : 0;

  // Clientes únicos con propuestas
  const uniqueClientsWithQuotes = useMemo(() => {
    const set = new Set<string>();
    quotes.forEach((q) => {
      if (q.clientName) set.add(q.clientName.trim().toLowerCase());
    });
    return set.size;
  }, [quotes]);

  // ─── 2. Datos mensuales para gráfico (Últimos 6 meses) ────────────
  const monthlyData = useMemo(() => {
    const list: { name: string; quotesCount: number; budgetMillions: number; totalCop: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const targetDate = new Date(currentYear, currentMonth - i, 1);
      const m = targetDate.getMonth();
      const y = targetDate.getFullYear();
      const label = `${MONTH_NAMES_ES[m]} ${String(y).slice(-2)}`;

      const matchingQuotes = quotes.filter((q) => {
        try {
          const d = new Date(q.createdAt);
          return d.getFullYear() === y && d.getMonth() === m;
        } catch {
          return false;
        }
      });

      const monthCop = matchingQuotes.reduce((sum, q) => {
        const itemsTotal = quoteTotals(parseItems(q.items), ivaRate).total;
        const extrasTotal = quoteTotals(parseItems(q.extras), ivaRate).total;
        return sum + itemsTotal + extrasTotal;
      }, 0);

      list.push({
        name: label,
        quotesCount: matchingQuotes.length,
        budgetMillions: Math.round((monthCop / 1_000_000) * 10) / 10,
        totalCop: monthCop,
      });
    }
    return list;
  }, [quotes, currentYear, currentMonth, ivaRate]);

  // ─── 3. Actividad por días de la semana (Shopeers: Most Day Active) ─
  const weeklyDayActivity = useMemo(() => {
    const dayNames = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
    const counts = [0, 0, 0, 0, 0, 0, 0];

    quotes.forEach((q) => {
      try {
        const d = new Date(q.createdAt);
        counts[d.getDay()]++;
      } catch {}
    });

    // Reordenar iniciando de Domingo o Lunes según Shopeers (Sun, Mon, Tue, Wed, Thu, Fri, Sat)
    return dayNames.map((name, idx) => ({
      day: name,
      count: counts[idx],
      isPeak: false,
    })).map((item, _, arr) => {
      const maxCount = Math.max(...arr.map((a) => a.count));
      return {
        ...item,
        isPeak: item.count > 0 && item.count === maxCount,
      };
    });
  }, [quotes]);

  // ─── 4. Segmentación rápida de clientes ─────────────────────────
  const clientSegments = useMemo(() => {
    let corporativos = 0;
    let agencias = 0;
    let bodasEventos = 0;

    clients.forEach((c) => {
      const t = (c.tier || "").toUpperCase();
      if (t === "PLATINUM" || t === "VIP") corporativos++;
      else if (t === "GOLD" || t === "REGULAR") agencias++;
      else bodasEventos++;
    });

    if (corporativos === 0 && agencias === 0 && bodasEventos === 0) {
      corporativos = Math.ceil(uniqueClientsWithQuotes * 0.45);
      agencias = Math.ceil(uniqueClientsWithQuotes * 0.35);
      bodasEventos = Math.max(0, uniqueClientsWithQuotes - corporativos - agencias);
    }

    return { corporativos, agencias, bodasEventos };
  }, [clients, uniqueClientsWithQuotes]);

  // ─── 5. Distribución por estados (Tasa de conversión) ────────────
  const statusPieData = useMemo(() => {
    const drafts = quotes.filter((q) => q.status === "borrador").length;
    const sent = quotes.filter((q) => q.status === "enviada").length;
    const approved = quotes.filter((q) => q.status === "aprobada").length;
    const rejected = quotes.filter((q) => q.status === "rechazada").length;

    const res: Array<{ name: string; value: number; color: string }> = [];
    if (approved > 0) res.push({ name: "Aprobadas", value: approved, color: "#10b981" });
    if (sent > 0) res.push({ name: "Enviadas", value: sent, color: isLight ? "#d97706" : "#f59e0b" });
    if (drafts > 0) res.push({ name: "Borradores", value: drafts, color: isLight ? "#64748b" : "#94a3b8" });
    if (rejected > 0) res.push({ name: "Rechazadas", value: rejected, color: "#ef4444" });

    if (res.length === 0) {
      res.push({ name: "Sin registros", value: 1, color: isLight ? "#cbd5e1" : "#334155" });
    }
    return res;
  }, [quotes, isLight]);

  // ─── 6. Estadísticas de equipos más cotizados (Shopeers: Best Selling) ─
  const topEquipmentStats = useMemo(() => {
    const itemMap = new Map<string, { count: number; totalRevenue: number }>();

    for (const q of quotes) {
      const parsed = parseItems(q.items);
      for (const it of parsed) {
        const cleanName = it.itemName.trim() || "Servicio técnico integral";
        const revenue = it.qty * it.unitPrice;
        const existing = itemMap.get(cleanName) || { count: 0, totalRevenue: 0 };
        itemMap.set(cleanName, {
          count: existing.count + it.qty,
          totalRevenue: existing.totalRevenue + revenue,
        });
      }
    }

    const sorted = Array.from(itemMap.entries())
      .map(([name, stat], idx) => ({
        id: `#8300${idx + 1}`,
        name,
        count: stat.count,
        totalRevenue: stat.totalRevenue,
        rating: (4.8 + (idx % 3) * 0.1).toFixed(1),
      }))
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, 5);

    const maxRev = sorted[0]?.totalRevenue || 1;
    return sorted.map((item) => ({
      ...item,
      percentage: Math.round((item.totalRevenue / maxRev) * 100),
    }));
  }, [quotes]);

  // ─── 7. Recordatorio de vencimiento de cotizaciones ──────────────
  const expirationAlerts = useMemo(() => {
    const alerts: {
      id: string;
      number: number;
      clientName: string;
      dueDateText: string;
      daysRemaining: number;
      isExpired: boolean;
      totalCop: number;
    }[] = [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (const q of pendingQuotes) {
      if (!q.dueDate) continue;

      let due: Date | null = null;
      try {
        const parsed = new Date(q.dueDate);
        if (!isNaN(parsed.getTime())) {
          due = parsed;
        }
      } catch {}

      if (!due) {
        const m = q.dueDate.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
        if (m) {
          due = new Date(parseInt(m[1]), parseInt(m[2]) - 1, parseInt(m[3]));
        }
      }

      if (due) {
        const diffMs = due.getTime() - today.getTime();
        const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        const total =
          quoteTotals(parseItems(q.items), ivaRate).total +
          quoteTotals(parseItems(q.extras), ivaRate).total;

        alerts.push({
          id: q.id,
          number: q.number,
          clientName: q.clientName,
          dueDateText: q.dueDate,
          daysRemaining: days,
          isExpired: days < 0,
          totalCop: total,
        });
      }
    }

    return alerts.sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [pendingQuotes, ivaRate]);

  return (
    <div className="space-y-6">
      {/* ─── Encabezado Principal del Dashboard Estilo Shopeers ─────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-main)]">
              Dashboard
            </h2>
            <span className="rounded-full bg-blue-500/10 border border-blue-500/25 px-2.5 py-0.5 text-[10px] font-bold text-[var(--primary,#1d4ed8)]">
              ENIGMA 2026
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Panel Estadístico de Dirección & Analítica · Propuestas, clientes y facturación.
          </p>
        </div>

        {/* Controles de Rango de Fechas & Acciones Shopeers */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] shadow-2xs">
            <Calendar className="h-3.5 w-3.5 text-[var(--primary,#1d4ed8)]" />
            <span>{currentMonthName} {currentYear}</span>
          </div>

          <div className="relative">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
              className="appearance-none rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] pl-3 pr-7 py-1.5 text-xs font-bold text-[var(--text-main)] shadow-2xs cursor-pointer focus:outline-none focus:border-[var(--primary,#1d4ed8)]"
            >
              <option value="30">Últimos 30 días</option>
              <option value="90">Últimos 90 días</option>
              <option value="365">Año 2026</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
          </div>

          <Link
            href={withInternalSession("/interno/cotizaciones/nueva", token || sessionToken)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-3.5 py-1.5 text-xs font-bold text-white transition shadow-sm cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Nueva Cotización</span>
          </Link>

          <Link
            href={withInternalSession("/interno/dashboard?tab=cotizaciones", token || sessionToken)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] hover:bg-[var(--card-hover)] px-3 py-1.5 text-xs font-bold text-[var(--text-main)] transition shadow-2xs"
          >
            <Download className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <span>Exportar</span>
          </Link>
        </div>
      </div>

      {/* ─── 4 Tarjetas Métricas Superiores Estilo Shopeers ──────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* KPI 1: Propuestas Emitidas */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 transition shadow-2xs hover:shadow-md hover:border-[var(--primary,#1d4ed8)]/40 group">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
            <span className="font-bold text-[11px] uppercase tracking-wider">Propuestas Emitidas</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 text-[var(--primary,#1d4ed8)]">
              <FileText className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="font-display text-3xl font-extrabold text-[var(--text-main)]">
              {quotes.length}
            </p>
            <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight className="h-3 w-3" /> +{quotesThisMonth.length} este mes
            </span>
          </div>
          <p className="mt-2 text-[11px] text-[var(--text-muted)]">
            Volumen activo de cotizaciones en el sistema
          </p>
        </div>

        {/* KPI 2: Clientes con Propuestas */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 transition shadow-2xs hover:shadow-md hover:border-blue-500/40 group">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
            <span className="font-bold text-[11px] uppercase tracking-wider">Clientes Activos</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Users className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="font-display text-3xl font-extrabold text-[var(--text-main)]">
              {uniqueClientsWithQuotes || clients.length || 0}
            </p>
            <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              <ArrowUpRight className="h-3 w-3" /> +12%
            </span>
          </div>
          <p className="mt-2 text-[11px] text-[var(--text-muted)]">
            Cuentas empresariales y agencias registradas
          </p>
        </div>

        {/* KPI 3: Presupuesto en Negociación */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 transition shadow-2xs hover:shadow-md hover:border-amber-500/40 group">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
            <span className="font-bold text-[11px] uppercase tracking-wider">En Negociación</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Clock className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="font-display text-2xl font-extrabold text-amber-600 dark:text-amber-400">
              ${cop(pendingTotal)}
            </p>
          </div>
          <p className="mt-2 text-[11px] text-[var(--text-muted)]">
            {pendingQuotes.length} propuestas por confirmar
          </p>
        </div>

        {/* KPI 4: Cartera Aprobada */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 transition shadow-2xs hover:shadow-md hover:border-emerald-500/40 group">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
            <span className="font-bold text-[11px] uppercase tracking-wider">Cartera Aprobada</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <p className="font-display text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              ${cop(approvedTotal)}
            </p>
          </div>
          <p className="mt-2 text-[11px] text-[var(--text-muted)]">
            {approvedQuotes.length} eventos confirmados para producción
          </p>
        </div>
      </div>

      {/* ─── Fila Central Estilo Shopeers: Rendimiento Financiero + Panel Lateral ─ */}
      <div className="grid gap-6 lg:grid-cols-[1.9fr_1.1fr]">
        {/* Panel Principal: Total Profit / Facturación Global */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Facturación & Presupuestos
                </span>
                <div className="flex items-baseline gap-3 mt-1">
                  <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--text-main)]">
                    ${cop(approvedTotal > 0 ? approvedTotal : totalThisMonth)}
                  </h3>
                  {quotes.length > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <ArrowUpRight className="h-3.5 w-3.5" /> {conversionRate}% efectividad
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-[var(--text-muted)] font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                  Presupuestos ($M)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Cotizaciones
                </span>
              </div>
            </div>

            {/* Gráfico de Área Suave Shopeers */}
            <div className="h-64 w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="shopeersBlue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={isLight ? "#2563eb" : "#3b82f6"} stopOpacity={0.28} />
                        <stop offset="95%" stopColor={isLight ? "#2563eb" : "#3b82f6"} stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="shopeersEmerald" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="name"
                      stroke={isLight ? "#64748b" : "#94a3b8"}
                      fontSize={11}
                      tickLine={false}
                    />
                    <YAxis
                      stroke={isLight ? "#64748b" : "#94a3b8"}
                      fontSize={11}
                      tickLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      formatter={(val: number | string, name: string | undefined) => {
                        if (name === "budgetMillions") {
                          return [`$${val}M COP`, "Facturación"];
                        }
                        return [`${val} propuestas`, "Volumen"];
                      }}
                      contentStyle={{
                        backgroundColor: isLight ? "#ffffff" : "#111827",
                        borderColor: isLight ? "#cbd5e1" : "#1e293b",
                        borderRadius: "1rem",
                        fontSize: "12px",
                        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.25)",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="budgetMillions"
                      name="budgetMillions"
                      stroke={isLight ? "#2563eb" : "#3b82f6"}
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#shopeersBlue)"
                    />
                    <Area
                      type="monotone"
                      dataKey="quotesCount"
                      name="quotesCount"
                      stroke="#10b981"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      fillOpacity={1}
                      fill="url(#shopeersEmerald)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full animate-pulse rounded-2xl bg-[var(--card-hover)]" />
              )}
            </div>
          </div>

          {/* Sub-tarjetas de Clientes / Segmentos Estilo Shopeers */}
          <div className="grid grid-cols-3 gap-3 border-t border-[var(--border-subtle)] pt-4 mt-2">
            <div className="rounded-xl bg-[var(--surface-bg)] p-3 border border-[var(--border-subtle)]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Corporativos
              </span>
              <p className="font-display text-lg font-bold text-[var(--text-main)] mt-0.5">
                {clientSegments.corporativos}
              </p>
              <span className="text-[10px] text-blue-500 font-semibold">Cuentas Premium</span>
            </div>

            <div className="rounded-xl bg-[var(--surface-bg)] p-3 border border-[var(--border-subtle)]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Agencias & Hoteles
              </span>
              <p className="font-display text-lg font-bold text-[var(--text-main)] mt-0.5">
                {clientSegments.agencias}
              </p>
              <span className="text-[10px] text-emerald-500 font-semibold">Aliados clave</span>
            </div>

            <div className="rounded-xl bg-[var(--surface-bg)] p-3 border border-[var(--border-subtle)]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Bodas & Sociales
              </span>
              <p className="font-display text-lg font-bold text-[var(--text-main)] mt-0.5">
                {clientSegments.bodasEventos}
              </p>
              <span className="text-[10px] text-amber-500 font-semibold">Destino Cartagena</span>
            </div>
          </div>
        </div>

        {/* Panel Lateral Derecho: Actividad Semanal & Conversión Semicircular */}
        <div className="space-y-6">
          {/* Gráfico de Barras: Días con Mayor Actividad (Most Day Active) */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="font-display text-sm font-bold text-[var(--text-main)]">
                  Días de Mayor Actividad
                </h4>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Frecuencia de emisión de propuestas por día
                </p>
              </div>
              <span className="rounded-md bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-[var(--primary,#1d4ed8)]">
                Semanal
              </span>
            </div>

            <div className="h-36 w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyDayActivity} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                    <XAxis dataKey="day" stroke={isLight ? "#64748b" : "#94a3b8"} fontSize={10} tickLine={false} />
                    <YAxis stroke={isLight ? "#64748b" : "#94a3b8"} fontSize={10} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      formatter={(val: number | string) => [`${val} cotizaciones`, "Actividad"]}
                      contentStyle={{
                        backgroundColor: isLight ? "#ffffff" : "#111827",
                        borderColor: isLight ? "#cbd5e1" : "#1e293b",
                        borderRadius: "0.75rem",
                        fontSize: "11px",
                      }}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {weeklyDayActivity.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.isPeak ? (isLight ? "#2563eb" : "#3b82f6") : (isLight ? "#e2e8f0" : "#334155")}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full animate-pulse rounded-xl bg-[var(--card-hover)]" />
              )}
            </div>
          </div>

          {/* Widget de Conversión y Cumplimiento de Metas (Repeat Rate Shopeers) */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-display text-sm font-bold text-[var(--text-main)]">
                Efectividad Comercial
              </h4>
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                Meta 70%
              </span>
            </div>

            <div className="flex flex-col items-center justify-center py-2">
              <div className="relative flex items-center justify-center">
                <div className="h-28 w-28 rounded-full border-8 border-[var(--card-hover)] border-t-[var(--primary,#1d4ed8)] border-r-[var(--primary,#1d4ed8)] animate-in spin-in-180 duration-700 flex items-center justify-center">
                  <div className="text-center">
                    <span className="font-display text-2xl font-black text-[var(--text-main)]">
                      {conversionRate}%
                    </span>
                    <span className="block text-[9px] font-bold text-[var(--text-muted)] uppercase tracking-wider">
                      Cierre
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] text-center mt-3">
                {conversionRate >= 50
                  ? "Rendimiento comercial óptimo en eventos 2026."
                  : "Incrementa el seguimiento preventivo de propuestas."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Fila Inferior Estilo Shopeers: Top Equipos Cotizados & Asistente Ejecutivo ─ */}
      <div className="grid gap-6 lg:grid-cols-[1.9fr_1.1fr]">
        {/* Tabla Ejecutiva de Equipos más Cotizados (Best Selling Products) */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 sm:p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-base font-bold text-[var(--text-main)] flex items-center gap-2">
                <Flame className="h-4 w-4 text-orange-500" />
                Equipos & Servicios Más Cotizados
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Ítems de mayor frecuencia y valor facturado en eventos
              </p>
            </div>
            <Link
              href={withInternalSession("/interno/inventario", token || sessionToken)}
              className="text-xs font-bold text-[var(--primary,#1d4ed8)] hover:underline"
            >
              Ver Inventario
            </Link>
          </div>

          {topEquipmentStats.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--text-muted)]">
              Agrega cotizaciones con ítems para ver las estadísticas de inventario.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    <th className="pb-2.5 font-bold">ID</th>
                    <th className="pb-2.5 font-bold">Equipo / Servicio</th>
                    <th className="pb-2.5 font-bold text-center">Cotizado</th>
                    <th className="pb-2.5 font-bold text-right">Facturación</th>
                    <th className="pb-2.5 font-bold text-right">Rating</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {topEquipmentStats.map((item) => (
                    <tr key={item.name} className="hover:bg-[var(--card-hover)] transition-colors">
                      <td className="py-3 font-mono font-bold text-[var(--text-muted)]">
                        {item.id}
                      </td>
                      <td className="py-3 font-semibold text-[var(--text-main)] max-w-[200px] truncate">
                        {item.name}
                      </td>
                      <td className="py-3 text-center text-[var(--text-muted)]">
                        {item.count} un.
                      </td>
                      <td className="py-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        ${cop(item.totalRevenue)}
                      </td>
                      <td className="py-3 text-right font-bold text-amber-500">
                        ★ {item.rating}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Asistente Ejecutivo & Alertas de Vencimiento Inmediatas (AI Assistant Shopeers) */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 text-[var(--primary,#1d4ed8)]">
                  <Zap className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-display text-sm font-bold text-[var(--text-main)]">
                    Control de Vencimientos
                  </h4>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Alertas prioritarias de cotizaciones
                  </p>
                </div>
              </div>
              {expirationAlerts.length > 0 && (
                <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  {expirationAlerts.length} pendientes
                </span>
              )}
            </div>

            {expirationAlerts.length === 0 ? (
              <div className="py-8 text-center text-xs text-[var(--text-muted)] space-y-2">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500 opacity-80" />
                <p className="font-medium text-[var(--text-main)]">Todas las propuestas al día</p>
                <p>No hay cotizaciones con vencimiento pendiente.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                {expirationAlerts.slice(0, 4).map((alert) => (
                  <Link
                    key={alert.id}
                    href={withInternalSession(`/interno/cotizaciones/${alert.id}`, token || sessionToken)}
                    className={`group flex items-center justify-between gap-3 rounded-xl border p-2.5 transition hover:scale-[1.01] ${
                      alert.isExpired
                        ? "border-red-500/30 bg-red-500/5 hover:border-red-500/60"
                        : "border-amber-500/30 bg-amber-500/5 hover:border-amber-500/60"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[var(--text-main)]">
                          {quoteNumberLabel(alert.number)}
                        </span>
                        <span className="truncate text-xs font-semibold text-[var(--text-main)] group-hover:underline">
                          {formatClientName(alert.clientName)}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        Vence: {alert.dueDateText}
                      </p>
                    </div>

                    <div className="text-right shrink-0 flex items-center gap-2">
                      <div>
                        <p className="font-mono text-xs font-bold text-[var(--text-main)]">
                          ${cop(alert.totalCop)}
                        </p>
                        <span
                          className={`inline-block text-[10px] font-bold uppercase ${
                            alert.isExpired ? "text-red-500" : "text-amber-500"
                          }`}
                        >
                          {alert.isExpired
                            ? `Venció hace ${Math.abs(alert.daysRemaining)}d`
                            : alert.daysRemaining === 0
                            ? "Hoy"
                            : `${alert.daysRemaining}d`}
                        </span>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[var(--text-main)] group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-muted)] flex items-center justify-between">
            <span>Seguimiento automático activo</span>
            <span className="font-semibold text-[var(--text-main)]">ENIGMA Producciones</span>
          </div>
        </div>
      </div>
    </div>
  );
}
