"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Lock, LogOut, Plus, Pencil, Trash2, MessageCircle, RefreshCw } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogHeader } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/lang-provider";
import { waLink } from "@/lib/site-config";
import { cn } from "@/lib/utils";

interface LeadDto {
  id: string;
  name: string;
  phone: string;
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

interface ServiceDto {
  id: string;
  slug: string;
  nameEs: string;
  nameEn: string;
  descEs: string;
  descEn: string;
  icon: string;
  features: string;
  order: number;
}

interface GalleryDto {
  id: string;
  url: string;
  category: string;
  titleEs: string;
  titleEn: string;
  order: number;
  active: boolean;
}

export function AdminDialog() {
  const { t, lang } = useLang();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const [leads, setLeads] = useState<LeadDto[]>([]);
  const [services, setServices] = useState<ServiceDto[]>([]);
  const [gallery, setGallery] = useState<GalleryDto[]>([]);

  const A = t.admin;

  const loadLeads = useCallback(async () => {
    try {
      const r = await fetch("/api/leads");
      const d = await r.json();
      if (Array.isArray(d.leads)) setLeads(d.leads);
    } catch {}
  }, []);

  const loadServices = useCallback(async () => {
    try {
      const r = await fetch("/api/services");
      const d = await r.json();
      if (Array.isArray(d.services)) setServices(d.services);
    } catch {}
  }, []);

  const loadGallery = useCallback(async () => {
    try {
      const r = await fetch("/api/gallery");
      const d = await r.json();
      if (Array.isArray(d.items)) setGallery(d.items);
    } catch {}
  }, []);

  const login = async () => {
    if (!password) return;
    setBusy(true);
    try {
      const r = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (r.ok) {
        setAuthed(true);
        sessionStorage.setItem("enigma-admin", "1");
        await Promise.all([loadLeads(), loadServices(), loadGallery()]);
      } else {
        toast({ description: A.wrongPass, variant: "destructive" });
      }
    } catch {
      toast({ description: A.wrongPass, variant: "destructive" });
    } finally {
      setBusy(false);
      setPassword("");
    }
  };

  // Si ya se autenticó en esta sesión, entrar directo al abrir
  useEffect(() => {
    if (open && !authed && sessionStorage.getItem("enigma-admin") === "1") {
      setAuthed(true);
      Promise.all([loadLeads(), loadServices(), loadGallery()]);
    }
  }, [open, authed, loadLeads, loadServices, loadGallery]);

  const logout = () => {
    setAuthed(false);
    sessionStorage.removeItem("enigma-admin");
  };

  const setLeadStatus = async (id: string, status: string) => {
    await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
  };

  const delLead = async (id: string) => {
    if (!confirm(A.leads.delete + "?")) return;
    await fetch(`/api/leads/${id}`, { method: "DELETE" });
    setLeads((prev) => prev.filter((l) => l.id !== id));
  };

  const delService = async (id: string) => {
    if (!confirm(A.servicesEditor.confirmDel)) return;
    await fetch(`/api/services/${id}`, { method: "DELETE" });
    setServices((prev) => prev.filter((s) => s.id !== id));
  };

  const delGallery = async (id: string) => {
    if (!confirm(A.galleryEditor.confirmDel)) return;
    await fetch(`/api/gallery/${id}`, { method: "DELETE" });
    setGallery((prev) => prev.filter((g) => g.id !== id));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="text-xs text-muted-foreground/50 hover:text-gold transition-colors tracking-wide">
          {t.footer.admin}
        </button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="bg-[#12100a] border-gold/25 max-w-3xl max-h-[85vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-gold tracking-wide">{A.title}</DialogTitle>
        </DialogHeader>

        {!authed ? (
          <div className="py-6">
            <div className="mx-auto w-14 h-14 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center text-gold">
              <Lock className="w-6 h-6" aria-hidden />
            </div>
            <div className="mt-5 max-w-xs mx-auto space-y-3">
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && login()}
                placeholder={A.password}
                className="text-center border-gold/30"
                aria-label={A.password}
              />
              <Button onClick={login} disabled={busy} className="w-full rounded-full bg-gold hover:bg-gold-light text-[#0b0a08] font-semibold">
                {A.login}
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-3">
              <Button variant="outline" size="sm" onClick={logout} className="border-gold/30 text-gold hover:bg-gold/10">
                <LogOut className="w-4 h-4 mr-1.5" aria-hidden />
                {A.logout}
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="border-gold/30 text-gold hover:bg-gold/10"
                aria-label="Refresh"
                onClick={() => Promise.all([loadLeads(), loadServices(), loadGallery()])}
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>

            <Tabs defaultValue="leads">
              <TabsList className="bg-[#1a150c] border border-gold/20">
                <TabsTrigger value="leads" className="data-[state=active]:bg-gold data-[state=active]:text-[#0b0a08]">
                  {A.tabs.leads} ({leads.length})
                </TabsTrigger>
                <TabsTrigger value="services" className="data-[state=active]:bg-gold data-[state=active]:text-[#0b0a08]">
                  {A.tabs.services}
                </TabsTrigger>
                <TabsTrigger value="gallery" className="data-[state=active]:bg-gold data-[state=active]:text-[#0b0a08]">
                  {A.tabs.gallery}
                </TabsTrigger>
              </TabsList>

              {/* ===== Leads ===== */}
              <TabsContent value="leads" className="mt-4">
                {leads.length === 0 ? (
                  <p className="text-center text-muted-foreground py-10">{A.leads.empty}</p>
                ) : (
                  <div className="space-y-3">
                    {leads.map((l) => {
                      let svcs: string[] = [];
                      try { svcs = JSON.parse(l.services); } catch {}
                      return (
                        <div key={l.id} className="rounded-lg border border-gold/20 bg-[#16130e] p-4">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="font-medium text-foreground">{l.name}</p>
                              <p className="text-sm text-gold">{l.phone}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Select value={l.status} onValueChange={(v) => setLeadStatus(l.id, v)}>
                                <SelectTrigger className="h-8 w-[130px] border-gold/30 text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-[#16130e] border-gold/25">
                                  <SelectItem value="nuevo">{A.leads.statusNew}</SelectItem>
                                  <SelectItem value="contactado">{A.leads.statusContacted}</SelectItem>
                                  <SelectItem value="cerrado">{A.leads.statusClosed}</SelectItem>
                                </SelectContent>
                              </Select>
                              <a
                                href={waLink(lang === "es" ? `Hola ${l.name}, te escribimos de ENIGMA Producciones por tu cotización.` : `Hi ${l.name}, we're messaging from ENIGMA about your quote.`)}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={A.leads.whatsapp}
                                className="h-8 w-8 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-[#0b0a08] transition-colors"
                              >
                                <MessageCircle className="w-4 h-4" aria-hidden />
                              </a>
                              <button
                                onClick={() => delLead(l.id)}
                                aria-label={A.leads.delete}
                                className="h-8 w-8 rounded-full border border-red-900/50 flex items-center justify-center text-red-400/80 hover:bg-red-900/30 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden />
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
                            {l.package ? (
                              <Badge className="bg-gold/15 text-gold text-[11px] border-0">{l.package}</Badge>
                            ) : null}
                            <Badge variant="outline" className="border-gold/25 text-muted-foreground text-[11px]">
                              {l.source}
                            </Badge>
                          </div>
                          {svcs.length > 0 && (
                            <p className="mt-2 text-xs text-foreground/70">
                              <span className="text-gold/80">{A.leads.servicesLabel}:</span> {svcs.join(" · ")}
                            </p>
                          )}
                          {l.eventDate && (
                            <p className="mt-1 text-xs text-foreground/70">
                              <span className="text-gold/80">{A.leads.date}:</span> {l.eventDate}
                            </p>
                          )}
                          {l.message && <p className="mt-2 text-sm text-foreground/80 italic">“{l.message}”</p>}
                          <p className="mt-2 text-[11px] text-muted-foreground">
                            {new Date(l.createdAt).toLocaleString(lang === "es" ? "es-CO" : "en-US")}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </TabsContent>

              {/* ===== Servicios ===== */}
              <TabsContent value="services" className="mt-4">
                <ServiceEditor
                  services={services}
                  onSaved={loadServices}
                  onDelete={delService}
                />
              </TabsContent>

              {/* ===== Galería ===== */}
              <TabsContent value="gallery" className="mt-4">
                <GalleryEditor items={gallery} onSaved={loadGallery} onDelete={delGallery} />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/* ================= Editor de servicios ================= */
function ServiceEditor({
  services,
  onSaved,
  onDelete,
}: {
  services: ServiceDto[];
  onSaved: () => Promise<void>;
  onDelete: (id: string) => void;
}) {
  const { t } = useLang();
  const E = t.admin.servicesEditor;
  const { toast } = useToast();
  const [editing, setEditing] = useState<ServiceDto | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ nameEs: "", nameEn: "", descEs: "", descEn: "", features: "" });
  const [busy, setBusy] = useState(false);

  const startCreate = () => {
    setForm({ nameEs: "", nameEn: "", descEs: "", descEn: "", features: "" });
    setCreating(true);
    setEditing(null);
  };

  const startEdit = (s: ServiceDto) => {
    let feats: string[] = [];
    try { feats = JSON.parse(s.features); } catch {}
    setForm({
      nameEs: s.nameEs,
      nameEn: s.nameEn,
      descEs: s.descEs,
      descEn: s.descEn,
      features: feats.join("\n"),
    });
    setEditing(s);
    setCreating(false);
  };

  const save = async () => {
    if (!form.nameEs.trim() || !form.nameEn.trim()) {
      toast({ description: E.nameEs, variant: "destructive" });
      return;
    }
    setBusy(true);
    const payload = {
      nameEs: form.nameEs,
      nameEn: form.nameEn,
      descEs: form.descEs,
      descEn: form.descEn,
      features: form.features.split("\n").map((f) => f.trim()).filter(Boolean),
    };
    try {
      if (editing) {
        await fetch(`/api/services/${editing.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        await fetch("/api/services", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      await onSaved();
      setCreating(false);
      setEditing(null);
      toast({ description: E.save + " ✓" });
    } catch {
      toast({ description: "Error", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  if (creating || editing) {
    return (
      <div className="rounded-lg border border-gold/25 bg-[#16130e] p-5 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>{E.nameEs}</Label>
            <Input value={form.nameEs} onChange={(e) => setForm({ ...form, nameEs: e.target.value })} className="border-gold/30" />
          </div>
          <div className="space-y-1.5">
            <Label>{E.nameEn}</Label>
            <Input value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="border-gold/30" />
          </div>
          <div className="space-y-1.5">
            <Label>{E.descEs}</Label>
            <Textarea value={form.descEs} onChange={(e) => setForm({ ...form, descEs: e.target.value })} rows={3} className="border-gold/30" />
          </div>
          <div className="space-y-1.5">
            <Label>{E.descEn}</Label>
            <Textarea value={form.descEn} onChange={(e) => setForm({ ...form, descEn: e.target.value })} rows={3} className="border-gold/30" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>{E.features}</Label>
          <Textarea value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} rows={4} className="border-gold/30" />
        </div>
        <div className="flex gap-3">
          <Button onClick={save} disabled={busy} className="bg-gold hover:bg-gold-light text-[#0b0a08] font-semibold rounded-full">
            {E.save}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setCreating(false);
              setEditing(null);
            }}
            className="border-gold/30 text-foreground/80"
          >
            {E.cancel}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Button onClick={startCreate} size="sm" className="bg-gold hover:bg-gold-light text-[#0b0a08] font-semibold rounded-full mb-4">
        <Plus className="w-4 h-4 mr-1" aria-hidden />
        {E.add}
      </Button>
      {services.length === 0 ? (
        <p className="text-center text-muted-foreground py-10">{E.empty}</p>
      ) : (
        <div className="space-y-2.5">
          {services.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-3 rounded-lg border border-gold/20 bg-[#16130e] px-4 py-3">
              <div className="min-w-0">
                <p className="font-medium truncate">{s.nameEs} <span className="text-muted-foreground font-normal text-sm">/ {s.nameEn}</span></p>
                <p className="text-xs text-muted-foreground truncate">{s.descEs}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => startEdit(s)} aria-label={E.edit} className="h-8 w-8 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold/10">
                  <Pencil className="w-4 h-4" aria-hidden />
                </button>
                <button onClick={() => onDelete(s.id)} aria-label={E.del} className="h-8 w-8 rounded-full border border-red-900/50 flex items-center justify-center text-red-400/80 hover:bg-red-900/30">
                  <Trash2 className="w-4 h-4" aria-hidden />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= Editor de galería ================= */
function GalleryEditor({
  items,
  onSaved,
  onDelete,
}: {
  items: GalleryDto[];
  onSaved: () => Promise<void>;
  onDelete: (id: string) => void;
}) {
  const { t } = useLang();
  const E = t.admin.galleryEditor;
  const { toast } = useToast();
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ url: "", category: "bodas", titleEs: "", titleEn: "" });

  const save = async () => {
    if (!form.url.trim() || !form.titleEs.trim() || !form.titleEn.trim()) {
      toast({ description: E.url, variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      await onSaved();
      setCreating(false);
      setForm({ url: "", category: "bodas", titleEs: "", titleEn: "" });
      toast({ description: E.save + " ✓" });
    } catch {
      toast({ description: "Error", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (item: GalleryDto) => {
    await fetch(`/api/gallery/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !item.active }),
    });
    await onSaved();
  };

  return (
    <div>
      {creating ? (
        <div className="rounded-lg border border-gold/25 bg-[#16130e] p-5 space-y-4 mb-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>{E.url}</Label>
              <Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="border-gold/30" placeholder="/images/gallery/foto.jpg" />
            </div>
            <div className="space-y-1.5">
              <Label>{E.cat}</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger className="border-gold/30"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#16130e] border-gold/25">
                  <SelectItem value="bodas">bodas</SelectItem>
                  <SelectItem value="quinceaneras">quinceaneras</SelectItem>
                  <SelectItem value="corporativos">corporativos</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>{E.titleEs}</Label>
              <Input value={form.titleEs} onChange={(e) => setForm({ ...form, titleEs: e.target.value })} className="border-gold/30" />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>{E.titleEn}</Label>
              <Input value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="border-gold/30" />
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={save} disabled={busy} className="bg-gold hover:bg-gold-light text-[#0b0a08] font-semibold rounded-full">
              {E.save}
            </Button>
            <Button variant="outline" onClick={() => setCreating(false)} className="border-gold/30 text-foreground/80">
              {E.cancel}
            </Button>
          </div>
        </div>
      ) : (
        <Button onClick={() => setCreating(true)} size="sm" className="bg-gold hover:bg-gold-light text-[#0b0a08] font-semibold rounded-full mb-4">
          <Plus className="w-4 h-4 mr-1" aria-hidden />
          {E.add}
        </Button>
      )}

      {items.length === 0 ? (
        <p className="text-center text-muted-foreground py-10">{E.empty}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {items.map((g) => (
            <div key={g.id} className={cn("rounded-lg overflow-hidden border border-gold/20 bg-[#16130e]", !g.active && "opacity-40")}>
              <div className="relative h-28">
                <Image src={g.url} alt={g.titleEs} fill className="object-cover" sizes="200px" unoptimized={g.url.startsWith("http")} />
              </div>
              <div className="p-2.5">
                <p className="text-xs font-medium truncate">{g.titleEs}</p>
                <p className="text-[10px] text-gold uppercase tracking-wider">{g.category}</p>
                <div className="mt-2 flex gap-1.5">
                  <button
                    onClick={() => toggleActive(g)}
                    aria-label={E.active}
                    className={cn(
                      "text-[10px] px-2 h-6 rounded-full border transition-colors",
                      g.active ? "border-gold/50 text-gold" : "border-muted text-muted-foreground"
                    )}
                  >
                    {g.active ? "● " + E.active : "○ " + E.active}
                  </button>
                  <button
                    onClick={() => onDelete(g.id)}
                    aria-label={E.del}
                    className="h-6 w-6 rounded-full border border-red-900/50 flex items-center justify-center text-red-400/80 hover:bg-red-900/30 ml-auto"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
