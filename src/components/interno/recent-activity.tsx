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
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import type { QuoteRow } from "@/components/interno/quote-row";
import { cop, quoteTotals, parseItems, quoteNumberLabel } from "@/lib/quote";
import { getClientSessionToken, withInternalSession } from "@/lib/interno-client";
import { useInternoTheme } from "@/components/interno/interno-theme-provider";
import { formatClientName } from "@/lib/client-utils";

interface RecentActivityProps {
  quotes: QuoteRow[];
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

export function RecentActivity({ quotes, ivaRate, sessionToken }: RecentActivityProps) {
  const [token, setToken] = useState<string | undefined>(sessionToken);
  const [mounted, setMounted] = useState(false);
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
    () => quotes.filter((q) => q.status === "borrador" || q.status === "enviada"),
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

  // Promedio por cotización (Ticket promedio)
  const allTotal = useMemo(() => {
    return quotes.reduce((sum, q) => {
      const itemsTotal = quoteTotals(parseItems(q.items), ivaRate).total;
      const extrasTotal = quoteTotals(parseItems(q.extras), ivaRate).total;
      return sum + itemsTotal + extrasTotal;
    }, 0);
  }, [quotes, ivaRate]);

  const avgTicket = quotes.length > 0 ? Math.round(allTotal / quotes.length) : 0;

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

  // ─── 3. Distribución por estados (Tasa de conversión) ────────────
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

  // ─── 4. Estadísticas de equipos más cotizados y comparativa de ingresos ─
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
      .map(([name, stat]) => ({ name, ...stat }))
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, 5);

    const maxRev = sorted[0]?.totalRevenue || 1;
    return sorted.map((item) => ({
      ...item,
      percentage: Math.round((item.totalRevenue / maxRev) * 100),
    }));
  }, [quotes]);

  // ─── 5. Recordatorio de vencimiento de cotizaciones ──────────────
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

      // Si no parseó directo, intentar detectar formato numérico YYYY-MM-DD
      if (!due) {
        const m = q.dueDate.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
        if (m) {
          due = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        }
      }

      if (due) {
        due.setHours(0, 0, 0, 0);
        const diffMs = due.getTime() - today.getTime();
        const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

        // Mostrar cotizaciones que vencen en los próximos 7 días o que ya vencieron recientemente
        if (diffDays <= 7) {
          const tot =
            quoteTotals(parseItems(q.items), ivaRate).total +
            quoteTotals(parseItems(q.extras), ivaRate).total;

          alerts.push({
            id: q.id,
            number: q.number,
            clientName: q.clientName,
            dueDateText: q.dueDate,
            daysRemaining: diffDays,
            isExpired: diffDays < 0,
            totalCop: tot,
          });
        }
      }
    }

    return alerts.sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [pendingQuotes, ivaRate]);

  return (
    <div className="mb-8 space-y-6">
      {/* ─── Encabezado Principal del Dashboard ─────────────────────── */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 sm:p-6 shadow-sm transition-colors duration-200">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 shadow-inner">
              <TrendingUp className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-main)]">
                  Dashboard de Cotizaciones & Métricas
                </h2>
                <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  En vivo
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Volumen comercial, tasa de conversión y análisis de inventario para{" "}
                <span className="capitalize font-semibold text-[var(--text-main)]">
                  {currentMonthName} {currentYear}
                </span>
                .
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-[var(--text-muted)] bg-[var(--card-hover)] px-3 py-1.5 rounded-lg border border-[var(--border-subtle)]">
              Total propuestas: <strong className="text-[var(--text-main)]">{quotes.length}</strong>
            </span>
          </div>
        </div>

        {/* ─── Tarjetas de Métricas Clave (KPIs) ────────────────────────── */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Métrica 1: Cotizaciones creadas este mes */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card-hover)] p-4.5 transition-all hover:border-[var(--text-main)]">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--text-main)]">
              <span>Este mes ({currentMonthName})</span>
              <Calendar className="h-4 w-4 text-[var(--text-muted)]" />
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <p className="font-display text-3xl font-extrabold text-[var(--text-main)]">
                {quotesThisMonth.length}
              </p>
              <span className="text-xs text-[var(--text-muted)] font-medium">cotizaciones</span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              Volumen cotizado:{" "}
              <strong className="font-mono text-xs font-bold text-[var(--text-main)]">
                ${cop(totalThisMonth)}
              </strong>
            </p>
          </div>

          {/* Métrica 2: Presupuesto Pendiente */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4.5 transition-all hover:border-amber-500/50">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <span>Presupuesto Pendiente</span>
              <Clock className="h-4 w-4" />
            </div>
            <div className="mt-2.5">
              <p className="font-mono text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-300">
                ${cop(pendingTotal)}
              </p>
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              En negociación: <strong className="text-[var(--text-main)]">{pendingQuotes.length}</strong> propuestas
            </p>
          </div>

          {/* Métrica 3: Cartera Aprobada */}
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4.5 transition-all hover:border-emerald-500/50">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <span>Cartera Aprobada</span>
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div className="mt-2.5">
              <p className="font-mono text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-300">
                ${cop(approvedTotal)}
              </p>
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              Cerradas en firme: <strong className="text-[var(--text-main)]">{approvedQuotes.length}</strong> eventos
            </p>
          </div>

          {/* Métrica 4: Tasa de Conversión */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card-hover)] p-4.5 transition-all hover:border-[var(--text-main)]">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--text-main)]">
              <span>Tasa de Conversión</span>
              <Sparkles className="h-4 w-4 text-[var(--text-muted)]" />
            </div>
            <div className="mt-2.5 flex items-baseline gap-2">
              <p className="font-display text-3xl font-extrabold text-[var(--text-main)]">
                {conversionRate}%
              </p>
              <span className="text-xs text-[var(--text-muted)] font-medium">efectividad</span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              Ticket promedio: <strong className="font-mono text-[var(--text-main)]">${cop(avgTicket)}</strong>
            </p>
          </div>
        </div>

        {/* ─── Fila de Gráficos: Volumen Mensual & Tasa de Conversión ─── */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          {/* Gráfico 1: Volumen Mensual de Cotizaciones y Presupuesto */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-[var(--text-main)] flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-[var(--text-muted)]" />
                  Volumen Mensual de Cotizaciones y Presupuesto
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Evolución semestral en cantidad de propuestas y presupuesto cotizado ($ Millones COP)
                </p>
              </div>
            </div>

            <div className="h-64 w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                          return [`$${val} Millones COP`, "Presupuesto"];
                        }
                        return [`${val} propuestas`, "Cotizaciones"];
                      }}
                      contentStyle={{
                        backgroundColor: isLight ? "#ffffff" : "#1e1e22",
                        borderColor: isLight ? "#e5e4de" : "#2d2d32",
                        borderRadius: "0.75rem",
                        fontSize: "12px",
                        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.2)",
                      }}
                    />
                    <Bar
                      dataKey="quotesCount"
                      name="quotesCount"
                      fill={isLight ? "#2563eb" : "#3b82f6"}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full animate-pulse rounded-lg bg-[var(--card-hover)]" />
              )}
            </div>
            <div className="mt-3 flex items-center justify-center gap-6 text-xs text-[var(--text-muted)] border-t border-[var(--border-subtle)] pt-2.5">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#2563eb]" />
                Cantidad de cotizaciones registradas por mes
              </span>
            </div>
          </div>

          {/* Gráfico 2: Embudo y Distribución de Estados */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 sm:p-5 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[var(--text-main)] flex items-center gap-2">
                <PieIcon className="h-4 w-4 text-[var(--text-muted)]" />
                Distribución Comercial & Conversión
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Porcentaje de aprobación vs negociación
              </p>

              <div className="h-48 w-full mt-2">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusPieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={75}
                        paddingAngle={3}
                      >
                        {statusPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: isLight ? "#ffffff" : "#111827",
                          borderColor: isLight ? "#cbd5e1" : "#1e293b",
                          borderRadius: "0.75rem",
                          fontSize: "12px",
                          color: isLight ? "#0f172a" : "#f8fafc",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full animate-pulse rounded-lg bg-[var(--card-hover)]" />
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-[var(--border-subtle)]">
              {statusPieData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-[var(--text-muted)] truncate">{item.name}:</span>
                  <strong className="text-[var(--text-main)] ml-auto font-mono">{item.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ─── Fila Inferior: Equipos más cotizados & Recordatorio de Vencimientos ─── */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Módulo 1: Estadísticas de Equipos más Cotizados y Comparativa de Ingresos */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-[var(--text-main)] flex items-center gap-2">
                  <Flame className="h-4 w-4 text-orange-500" />
                  Equipos más Cotizados & Comparativa de Ingresos
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Inventario con mayor frecuencia y facturación presupuestada
                </p>
              </div>
            </div>

            {topEquipmentStats.length === 0 ? (
              <p className="py-8 text-center text-xs text-[var(--text-muted)]">
                Agrega cotizaciones con ítems para ver las estadísticas de inventario.
              </p>
            ) : (
              <div className="space-y-3.5">
                {topEquipmentStats.map((item, idx) => (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-bold text-[var(--text-main)]">
                          #{idx + 1}
                        </span>
                        <span className="font-medium text-[var(--text-main)] truncate max-w-[200px] sm:max-w-xs">
                          {item.name}
                        </span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono font-bold text-[var(--text-main)]">
                          ${cop(item.totalRevenue)}
                        </span>
                        <span className="ml-1 text-[11px] text-[var(--text-muted)]">
                          ({item.count} un.)
                        </span>
                      </div>
                    </div>
                    {/* Barra de progreso */}
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--card-hover)]">
                      <div
                        className="h-full rounded-full bg-blue-600 dark:bg-blue-500 transition-all duration-500"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Módulo 2: Recordatorio de Vencimiento de Cotizaciones */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 sm:p-5 flex flex-col justify-between">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-[var(--text-main)] flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-amber-500" />
                    Recordatorio de Vencimiento de Cotizaciones
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Propuestas en negociación que requieren seguimiento comercial
                  </p>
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
                  <p>No hay cotizaciones próximas a vencer en los próximos 7 días.</p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                  {expirationAlerts.slice(0, 5).map((alert) => (
                    <Link
                      key={alert.id}
                      href={withInternalSession(`/interno/cotizaciones/${alert.id}`, token || sessionToken)}
                      className={`group flex items-center justify-between gap-3 rounded-xl border p-2.5 transition-all hover:scale-[1.01] ${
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
                              ? "Vence hoy"
                              : `Vence en ${alert.daysRemaining}d`}
                          </span>
                        </div>
                        <ArrowRight className="h-4 w-4 text-[var(--text-muted)] group-hover:text-[var(--text-main)] group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-muted)] flex items-center justify-between">
              <span>Alertas activas para propuestas sin cerrar</span>
              <span className="font-medium text-[var(--text-main)]">Seguimiento preventivo</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
