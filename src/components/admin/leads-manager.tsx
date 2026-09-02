"use client";

import { useCallback, useState } from "react";
import { MessageCircle, RefreshCw, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { waLink } from "@/lib/site-config";

export interface LeadDto {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  eventType: string;
  guests: number | null;
  eventDate: string | null;
  services: string;
  package: string | null;
  message: string | null;
  source: string;
  status: string;
  createdAt: string;
}

const STATUS_LABELS: Record<string, string> = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  cerrado: "Cerrado",
};

/** Bandeja de cotizaciones y mensajes de clientes. */
export function LeadsManager() {
  const { toast } = useToast();
  const [leads, setLeads] = useState<LeadDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("todos");

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/leads");
      const d = await r.json();
      if (Array.isArray(d.leads)) setLeads(d.leads);
    } catch {}
    setLoading(false);
  }, []);

  if (loading && leads.length === 0) void load();

  const setStatus = async (id: string, status: string) => {
    await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
  };

  const del = async (lead: LeadDto) => {
    if (!confirm(`¿Eliminar la cotización de ${lead.name}?`)) return;
    await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
    setLeads((prev) => prev.filter((l) => l.id !== lead.id));
    toast({ description: "Cotización eliminada" });
  };

  const filtered = filter === "todos" ? leads : leads.filter((l) => l.status === filter);
  const newCount = leads.filter((l) => l.status === "nuevo").length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-gold">
            Cotizaciones {newCount > 0 && <span className="ml-1 rounded-full bg-gold px-2.5 py-0.5 align-middle text-xs text-ink">{newCount} nueva(s)</span>}
          </h2>
          <p className="mt-1 text-sm text-foreground/60">Solicitudes recibidas desde el cotizador y el formulario de contacto.</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-9 rounded-md border border-gold/30 bg-background/60 px-3 text-sm"
            aria-label="Filtrar por estado"
          >
            <option value="todos">Todos ({leads.length})</option>
            <option value="nuevo">Nuevos</option>
            <option value="contactado">Contactados</option>
            <option value="cerrado">Cerrados</option>
          </select>
          <Button variant="outline" size="icon" onClick={() => void load()} className="border-gold/30 text-gold hover:bg-gold/10" aria-label="Recargar">
            <RefreshCw className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          {loading ? "Cargando…" : "No hay cotizaciones en este filtro."}
        </p>
      ) : (
        <div className="space-y-3">
          {filtered.map((l) => {
            let svcs: string[] = [];
            try {
              svcs = JSON.parse(l.services);
            } catch {}
            return (
              <div key={l.id} className="rounded-xl border border-gold/20 bg-muted/40 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-foreground">{l.name}</p>
                    <p className="text-sm text-gold">{l.phone}</p>
                    {l.email && <p className="text-xs text-foreground/60">{l.email}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={l.status}
                      onChange={(e) => void setStatus(l.id, e.target.value)}
                      className="h-8 rounded-md border border-gold/30 bg-background/60 px-2 text-xs"
                      aria-label="Estado"
                    >
                      <option value="nuevo">{STATUS_LABELS.nuevo}</option>
                      <option value="contactado">{STATUS_LABELS.contactado}</option>
                      <option value="cerrado">{STATUS_LABELS.cerrado}</option>
                    </select>
                    <a
                      href={waLink(`Hola ${l.name}, te escribimos de ENIGMA Producciones por tu cotización.`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="WhatsApp"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/30 text-gold transition-colors hover:bg-gold hover:text-ink"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden />
                    </a>
                    <button
                      onClick={() => void del(l)}
                      aria-label="Eliminar"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-red-900/50 text-red-400/80 transition-colors hover:bg-red-900/30"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge variant="outline" className="border-gold/40 text-gold text-[11px]">
                    {l.eventType}
                  </Badge>
                  {l.guests ? (
                    <Badge variant="outline" className="border-gold/25 text-foreground/70 text-[11px]">
                      ~{l.guests} pax
                    </Badge>
                  ) : null}
                  {l.package ? <Badge className="border-0 bg-gold/15 text-gold text-[11px]">{l.package}</Badge> : null}
                  <Badge variant="outline" className="border-gold/25 text-muted-foreground text-[11px]">
                    {l.source}
                  </Badge>
                  {l.status !== "nuevo" && (
                    <Badge variant="outline" className="border-gold/25 text-muted-foreground text-[11px]">
                      {STATUS_LABELS[l.status] ?? l.status}
                    </Badge>
                  )}
                </div>
                {svcs.length > 0 && (
                  <p className="mt-2 text-xs text-foreground/70">
                    <span className="text-gold/80">Servicios:</span> {svcs.join(" · ")}
                  </p>
                )}
                {l.eventDate && (
                  <p className="mt-1 text-xs text-foreground/70">
                    <span className="text-gold/80">Fecha:</span> {l.eventDate}
                  </p>
                )}
                {l.message && <p className="mt-2 text-sm italic text-foreground/80">“{l.message}”</p>}
                <p className="mt-2 text-[11px] text-muted-foreground">{new Date(l.createdAt).toLocaleString("es-CO")}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
