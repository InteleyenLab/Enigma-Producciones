"use client";

import { useEffect, useState, useRef, useTransition } from "react";
import Image from "next/image";
import {
  Upload,
  Plus,
  Trash2,
  Edit2,
  Eye,
  EyeOff,
  Sparkles,
  MapPin,
  Calendar,
  Volume2,
  Tv,
  Flame,
  Layers,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  ExternalLink,
  Image as ImageIcon,
} from "lucide-react";
import { authFetch } from "@/lib/interno-client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export interface GalleryItem {
  id: string;
  url: string;
  category: string;
  titleEs: string;
  titleEn: string;
  order: number;
  active: boolean;
  venueEs?: string;
  venueEn?: string;
  year?: string;
  attendance?: string;
  sound?: string;
  lighting?: string;
  video?: string;
  fx?: string;
  rigging?: string;
}

const CATEGORIES = [
  { key: "bodas", label: "Bodas" },
  { key: "quinceaneras", label: "XV Años" },
  { key: "grados", label: "Grados" },
  { key: "corporativos", label: "Corporativos" },
];

export function GaleriaAdmin() {
  const { toast } = useToast();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState<string>("todos");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal de Crear / Editar
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);

  // Form State
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState("bodas");
  const [titleEs, setTitleEs] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [order, setOrder] = useState<number>(0);
  const [active, setActive] = useState(true);

  // Ficha Técnica (Dossier interactivo al hacer clic)
  const [venueEs, setVenueEs] = useState("");
  const [venueEn, setVenueEn] = useState("");
  const [year, setYear] = useState("2026");
  const [attendance, setAttendance] = useState("");
  const [sound, setSound] = useState("");
  const [lighting, setLighting] = useState("");
  const [video, setVideo] = useState("");
  const [fx, setFx] = useState("");
  const [rigging, setRigging] = useState("");

  // Subida de imagen
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Modal de confirmación de eliminación
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await authFetch("/api/interno/gallery", { cache: "no-store" });
      const data = await res.json();
      if (data?.items) {
        setItems(data.items);
      }
    } catch {
      toast({
        title: "Error de conexión",
        description: "No se pudieron cargar las fotos de la galería.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const openCreateDialog = () => {
    setEditingItem(null);
    setUrl("");
    setCategory("bodas");
    setTitleEs("");
    setTitleEn("");
    setOrder(items.length + 1);
    setActive(true);

    // Sugerencias por defecto
    applyCategoryDefaults("bodas");
    setDialogOpen(true);
  };

  const openEditDialog = (item: GalleryItem) => {
    setEditingItem(item);
    setUrl(item.url || "");
    setCategory(item.category || "bodas");
    setTitleEs(item.titleEs || "");
    setTitleEn(item.titleEn || "");
    setOrder(item.order ?? 0);
    setActive(item.active !== false);

    setVenueEs(item.venueEs || "");
    setVenueEn(item.venueEn || "");
    setYear(item.year || "2026");
    setAttendance(item.attendance || "");
    setSound(item.sound || "");
    setLighting(item.lighting || "");
    setVideo(item.video || "");
    setFx(item.fx || "");
    setRigging(item.rigging || "");

    setDialogOpen(true);
  };

  const applyCategoryDefaults = (cat: string) => {
    if (cat === "bodas") {
      setVenueEs("Baluarte San Francisco Javier · Centro Histórico, Cartagena");
      setVenueEn("San Francisco Javier Bastion · Walled City, Cartagena");
      setAttendance("180 – 350 invitados");
      setSound("Sistemas Line Array activo de 3 vías con subgraves 18\" y microfonía digital Shure SLX-D.");
      setLighting("Cabezas móviles Beam 7R, iluminación arquitectónica cálida en muros coloniales y mesa principal.");
      setVideo("Pantalla LED P2.9 High Definition calibrada para visuales personalizados de la pareja.");
      setFx("Criojets CO2 en hora loca y chispas frías Sparkular para primer baile nupcial.");
      setRigging("Estructura Truss en aluminio pulido certificada para intemperie frente al mar.");
    } else if (cat === "quinceaneras") {
      setVenueEs("Salón Imperial · Casa 1537, Cartagena");
      setVenueEn("Imperial Ballroom · Casa 1537, Cartagena");
      setAttendance("200 – 400 invitados");
      setSound("Rider DJ profesional con monitoreo cabina, subwoofer doble y sistema envolvente para fiesta.");
      setLighting("Show de iluminación inteligente DMX con cabezas móviles Spot y barras LED pixel mapping.");
      setVideo("Cabina DJ Booth LED integrada y pantalla central P2.9 para homenaje.");
      setFx("Humo bajo denso tipo nube para el vals, criojets CO2 y chispas frías.");
      setRigging("Montaje perimetral autoportante en aluminio sin anclajes invasivos.");
    } else if (cat === "grados") {
      setVenueEs("Centro de Convenciones Cartagena de Indias (CCCI)");
      setVenueEn("Cartagena Convention Center (CCCI)");
      setAttendance("500 – 1.200 asistentes");
      setSound("Distribución sonora uniforme con delays calibrados y microfonía para presídium.");
      setLighting("Iluminación de escenario frontal blanca balanceada para transmisión y fotografía.");
      setVideo("Pantalla LED gigante central y pantallas de repetición 4K.");
      setFx("Confeti stream metálico dorado y chispas frías sincronizadas.");
      setRigging("Parrilla de rigging suspendida a motor bajo norma de seguridad.");
    } else {
      setVenueEs("Hotel Sofitel Legend Santa Clara · Cartagena de Indias");
      setVenueEn("Sofitel Legend Santa Clara Hotel · Cartagena de Indias");
      setAttendance("250 – 800 delegados");
      setSound("Consolas digitales Midas, microfonía inalámbrica de solapa y mano.");
      setLighting("Diseño lumínico corporativo con paleta de marca y wash escénico.");
      setVideo("Display LED Ultra-HD P2.9 con switchers de video profesionales.");
      setFx("Iluminación de apertura con gobos personalizados.");
      setRigging("Estructuras modulares de aluminio negro mate de bajo reflejo.");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await authFetch("/api/interno/gallery/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Error al subir la imagen");
      }
      setUrl(data.url);
      toast({
        title: "¡Imagen optimizada con éxito!",
        description: "Se procesó y guardó en formato WebP de alta velocidad.",
      });
    } catch (err: any) {
      toast({
        title: "Error en la subida",
        description: err.message || "No se pudo subir la foto.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      toast({
        title: "Falta la imagen",
        description: "Debes subir una foto o especificar una URL.",
        variant: "destructive",
      });
      return;
    }
    if (!titleEs.trim()) {
      toast({
        title: "Falta el título",
        description: "Ingresa el nombre o título del evento.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    const payload = {
      url: url.trim(),
      category,
      titleEs: titleEs.trim(),
      titleEn: titleEn.trim() || titleEs.trim(),
      order: Number(order) || 0,
      active,
      venueEs: venueEs.trim(),
      venueEn: venueEn.trim() || venueEs.trim(),
      year: year.trim() || "2026",
      attendance: attendance.trim(),
      sound: sound.trim(),
      lighting: lighting.trim(),
      video: video.trim(),
      fx: fx.trim(),
      rigging: rigging.trim(),
    };

    try {
      let res;
      if (editingItem) {
        res = await authFetch("/api/interno/gallery", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingItem.id, ...payload }),
        });
      } else {
        res = await authFetch("/api/interno/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error al guardar");

      toast({
        title: editingItem ? "Foto actualizada" : "Foto añadida a la galería",
        description: `"${titleEs}" ya está lista en el sistema.`,
      });

      setDialogOpen(false);
      fetchItems();
    } catch (err: any) {
      toast({
        title: "Error al guardar",
        description: err.message || "No se pudo guardar la información.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: GalleryItem) => {
    const nextActive = !item.active;
    // Optimistic update
    setItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, active: nextActive } : it))
    );

    try {
      const res = await authFetch("/api/interno/gallery", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, active: nextActive }),
      });
      if (!res.ok) throw new Error();
      toast({
        title: nextActive ? "Foto visible en web pública" : "Foto oculta",
        description: nextActive
          ? `"${item.titleEs}" ahora se muestra a los visitantes.`
          : `"${item.titleEs}" ha sido ocultada de la galería pública.`,
      });
    } catch {
      // Revert
      setItems((prev) =>
        prev.map((it) => (it.id === item.id ? { ...it, active: item.active } : it))
      );
      toast({
        title: "Error",
        description: "No se pudo actualizar el estado de visibilidad.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await authFetch(`/api/interno/gallery?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();

      setItems((prev) => prev.filter((it) => it.id !== id));
      toast({
        title: "Foto eliminada",
        description: "El registro ha sido removido de la galería.",
      });
      setDeleteConfirmId(null);
    } catch {
      toast({
        title: "Error al eliminar",
        description: "No se pudo eliminar la foto seleccionada.",
        variant: "destructive",
      });
    }
  };

  const handleResetDefaults = async () => {
    if (!confirm("¿Deseas restaurar el catálogo fotográfico oficial 2026 de ENIGMA? Se sobreescribirán las fotos actuales.")) {
      return;
    }
    setLoading(true);
    try {
      const res = await authFetch("/api/interno/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_defaults" }),
      });
      const data = await res.json();
      if (data?.items) {
        setItems(data.items);
        toast({
          title: "Catálogo restaurado",
          description: "Se cargaron los 18 montajes oficiales del portafolio.",
        });
      }
    } catch {
      toast({
        title: "Error",
        description: "No se pudo restaurar el catálogo.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = items.filter((it) => {
    const matchCat = filterCategory === "todos" || it.category === filterCategory;
    const matchSearch =
      searchQuery === "" ||
      it.titleEs.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (it.venueEs && it.venueEs.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchCat && matchSearch;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Encabezado Principal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/15 text-gold border border-gold/30">
              <ImageIcon className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold font-display text-[var(--text-main)]">
                Gestor de Galería & Portafolio
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                Sube fotos de tus eventos reales, asigna su ficha técnica y controla lo que ven tus clientes en la web.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={handleResetDefaults}
            className="text-xs border-[var(--border-subtle)] hover:text-gold"
            title="Restaurar las 18 fotos por defecto"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            Restaurar Catálogo
          </Button>
          <Button
            onClick={openCreateDialog}
            className="bg-gold text-ink font-semibold hover:bg-gold-light shadow-md shadow-gold/20"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Subir Nueva Foto
          </Button>
        </div>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <button
            onClick={() => setFilterCategory("todos")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition cursor-pointer shrink-0 ${
              filterCategory === "todos"
                ? "bg-gold text-ink"
                : "border border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-gold hover:text-gold"
            }`}
          >
            Todos ({items.length})
          </button>
          {CATEGORIES.map((c) => {
            const count = items.filter((x) => x.category === c.key).length;
            return (
              <button
                key={c.key}
                onClick={() => setFilterCategory(c.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition cursor-pointer shrink-0 ${
                  filterCategory === c.key
                    ? "bg-gold text-ink"
                    : "border border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-gold hover:text-gold"
                }`}
              >
                {c.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por título o lugar..."
            className="pl-9 h-9 text-xs rounded-xl bg-[var(--card)]"
          />
        </div>
      </div>

      {/* Grid de Fotos de la Galería */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-72 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] animate-pulse"
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] p-12 text-center">
          <ImageIcon className="h-10 w-10 text-[var(--text-muted)] mx-auto mb-3 opacity-40" />
          <p className="font-semibold text-sm text-[var(--text-main)]">
            No se encontraron fotos con este filtro
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Prueba cambiando la categoría de búsqueda o sube una nueva foto.
          </p>
          <Button
            onClick={openCreateDialog}
            size="sm"
            className="mt-4 bg-gold text-ink font-semibold"
          >
            <Plus className="h-3.5 w-3.5 mr-1" /> Subir foto ahora
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className={`group flex flex-col rounded-2xl border overflow-hidden bg-[var(--card)] transition-all duration-300 hover:border-gold/60 hover:shadow-xl ${
                item.active
                  ? "border-[var(--border-subtle)]"
                  : "border-red-500/20 opacity-75"
              }`}
            >
              {/* Imagen y badges de cabecera */}
              <div className="relative aspect-[4/3] w-full bg-black/40 overflow-hidden">
                <Image
                  src={item.url}
                  alt={item.titleEs}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />

                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="rounded-full border border-gold/40 bg-gold/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold backdrop-blur-md">
                    {item.category}
                  </span>
                  {!item.active && (
                    <span className="rounded-full border border-red-500/40 bg-red-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-400 backdrop-blur-md">
                      Oculta
                    </span>
                  )}
                </div>

                <div className="absolute top-3 right-3">
                  <span className="rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-mono text-white/80 backdrop-blur-md border border-white/10">
                    #{item.order}
                  </span>
                </div>

                {/* Lugar en la parte inferior de la foto */}
                {item.venueEs && (
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center gap-1.5 text-xs text-white/90 drop-shadow-sm truncate">
                    <MapPin className="h-3 w-3 text-gold shrink-0" />
                    <span className="truncate text-[11px]">{item.venueEs}</span>
                  </div>
                )}
              </div>

              {/* Contenido descriptivo */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="font-display font-bold text-sm text-[var(--text-main)] group-hover:text-gold transition-colors line-clamp-1">
                    {item.titleEs}
                  </h3>
                  {item.titleEn && item.titleEn !== item.titleEs && (
                    <p className="text-[11px] text-[var(--text-muted)] italic line-clamp-1">
                      {item.titleEn}
                    </p>
                  )}

                  {/* Resumen de equipamiento / ficha técnica */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] text-[var(--text-muted)]">
                    {item.sound && (
                      <span className="inline-flex items-center gap-1 bg-[var(--surface-bg)] border border-[var(--border-subtle)] px-2 py-0.5 rounded-md">
                        <Volume2 className="h-2.5 w-2.5 text-gold" /> Audio
                      </span>
                    )}
                    {item.lighting && (
                      <span className="inline-flex items-center gap-1 bg-[var(--surface-bg)] border border-[var(--border-subtle)] px-2 py-0.5 rounded-md">
                        <Sparkles className="h-2.5 w-2.5 text-gold" /> Iluminación
                      </span>
                    )}
                    {item.video && (
                      <span className="inline-flex items-center gap-1 bg-[var(--surface-bg)] border border-[var(--border-subtle)] px-2 py-0.5 rounded-md">
                        <Tv className="h-2.5 w-2.5 text-gold" /> Pantallas LED
                      </span>
                    )}
                    {item.fx && (
                      <span className="inline-flex items-center gap-1 bg-[var(--surface-bg)] border border-[var(--border-subtle)] px-2 py-0.5 rounded-md">
                        <Flame className="h-2.5 w-2.5 text-gold" /> Efectos FX
                      </span>
                    )}
                    {item.rigging && (
                      <span className="inline-flex items-center gap-1 bg-[var(--surface-bg)] border border-[var(--border-subtle)] px-2 py-0.5 rounded-md">
                        <Layers className="h-2.5 w-2.5 text-gold" /> Truss
                      </span>
                    )}
                  </div>
                </div>

                {/* Acciones de la tarjeta */}
                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={item.active}
                      onCheckedChange={() => handleToggleActive(item)}
                      aria-label="Mostrar en web"
                    />
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {item.active ? "En web" : "Oculta"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(item)}
                      className="h-8 w-8 p-0 text-[var(--text-muted)] hover:text-gold hover:bg-gold/10"
                      title="Editar foto y ficha técnica"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteConfirmId(item.id)}
                      className="h-8 w-8 p-0 text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10"
                      title="Eliminar foto"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal / Diálogo: Subir o Editar Foto */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[var(--card)] border-[var(--border-subtle)]">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-bold text-[var(--text-main)]">
              {editingItem ? "Editar Foto & Ficha Técnica" : "Subir Nueva Foto a la Galería"}
            </DialogTitle>
            <DialogDescription className="text-xs text-[var(--text-muted)]">
              Configura la fotografía y la información detallada que verán los clientes al abrirla en el modal.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-5 py-2">
            {/* 1. Selector y Vista Previa de la Imagen */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[var(--text-main)]">
                Fotografía del Evento
              </label>

              <div className="flex flex-col sm:flex-row gap-4 items-start">
                {/* Zona de subida Drag & Drop */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full sm:w-1/2 h-44 border-2 border-dashed border-[var(--border-subtle)] hover:border-gold rounded-2xl flex flex-col items-center justify-center p-4 text-center cursor-pointer bg-[var(--surface-bg)] transition group"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                  <Upload className="h-7 w-7 text-gold mb-2 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-semibold text-[var(--text-main)]">
                    {uploading ? "Optimizando imagen..." : "Haz clic para seleccionar foto"}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)] mt-1">
                    JPG, PNG o WebP. Se optimiza automáticamente a alta velocidad.
                  </p>
                </div>

                {/* Previsualización */}
                <div className="w-full sm:w-1/2 h-44 rounded-2xl border border-[var(--border-subtle)] bg-black/40 overflow-hidden relative flex items-center justify-center">
                  {url ? (
                    <Image
                      src={url}
                      alt="Vista previa"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="text-center p-3 text-[var(--text-muted)]">
                      <ImageIcon className="h-8 w-8 mx-auto mb-1 opacity-30" />
                      <span className="text-xs">Sin imagen seleccionada</span>
                    </div>
                  )}
                </div>
              </div>

              {/* O bien, URL directa */}
              <div className="pt-1">
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="O ingresa la URL de la imagen: /images/gallery/... o https://..."
                  className="text-xs h-8 bg-[var(--surface-bg)]"
                />
              </div>
            </div>

            {/* 2. Datos Principales */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-xs font-semibold text-[var(--text-main)]">
                  Categoría
                </label>
                <select
                  value={category}
                  onChange={(e) => {
                    const newCat = e.target.value;
                    setCategory(newCat);
                    // Si es nuevo ítem, sugerir datos técnicos
                    if (!editingItem) applyCategoryDefaults(newCat);
                  }}
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-2 text-xs text-[var(--text-main)]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--text-main)]">
                  Orden de Aparición
                </label>
                <Input
                  type="number"
                  value={order}
                  onChange={(e) => setOrder(Number(e.target.value))}
                  className="mt-1 text-xs h-9 bg-[var(--surface-bg)]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[var(--text-main)]">
                  Título del Evento (Español) *
                </label>
                <Input
                  value={titleEs}
                  onChange={(e) => setTitleEs(e.target.value)}
                  placeholder="Ej: Recepción nupcial bajo las estrellas"
                  className="mt-1 text-xs h-9 bg-[var(--surface-bg)] font-medium"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-[var(--text-main)]">
                  Título del Evento (Inglés - Opcional)
                </label>
                <Input
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="Ej: Wedding reception under the stars"
                  className="mt-1 text-xs h-9 bg-[var(--surface-bg)]"
                />
              </div>
            </div>

            {/* 3. Ficha Técnica y Dossier (La descripción que aparece al abrir la foto) */}
            <div className="rounded-2xl border border-gold/30 bg-[var(--surface-bg)] p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-gold font-bold text-xs uppercase tracking-wider">
                  <Sparkles className="h-4 w-4" />
                  <span>Ficha Técnica & Dossier de Producción</span>
                </div>
                <button
                  type="button"
                  onClick={() => applyCategoryDefaults(category)}
                  className="text-[11px] text-gold hover:underline cursor-pointer"
                >
                  Cargar plantilla sugerida
                </button>
              </div>

              <p className="text-[11px] text-[var(--text-muted)]">
                Esta es la información técnica y de venue que tus clientes leen al hacer clic y abrir la foto en grande.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-[var(--text-main)] flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-gold" /> Lugar / Venue (Español)
                  </label>
                  <Input
                    value={venueEs}
                    onChange={(e) => setVenueEs(e.target.value)}
                    placeholder="Ej: Baluarte San Francisco Javier · Cartagena"
                    className="mt-1 text-xs h-8 bg-[var(--card)]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[var(--text-main)] flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-gold" /> Temporada / Año
                  </label>
                  <Input
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="Ej: 2026"
                    className="mt-1 text-xs h-8 bg-[var(--card)]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[var(--text-main)]">
                    Aforo / Asistentes
                  </label>
                  <Input
                    value={attendance}
                    onChange={(e) => setAttendance(e.target.value)}
                    placeholder="Ej: 200 – 350 invitados"
                    className="mt-1 text-xs h-8 bg-[var(--card)]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-[var(--text-main)] flex items-center gap-1">
                    <Volume2 className="h-3 w-3 text-gold" /> Audio / Sonido
                  </label>
                  <Input
                    value={sound}
                    onChange={(e) => setSound(e.target.value)}
                    placeholder="Ej: Sistemas Line Array activo con microfonía Shure SLX-D..."
                    className="mt-1 text-xs h-8 bg-[var(--card)]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-[var(--text-main)] flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-gold" /> Iluminación
                  </label>
                  <Input
                    value={lighting}
                    onChange={(e) => setLighting(e.target.value)}
                    placeholder="Ej: Cabezas móviles Beam 7R, iluminación arquitectónica cálida..."
                    className="mt-1 text-xs h-8 bg-[var(--card)]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-[var(--text-main)] flex items-center gap-1">
                    <Tv className="h-3 w-3 text-gold" /> Video & Pantallas LED
                  </label>
                  <Input
                    value={video}
                    onChange={(e) => setVideo(e.target.value)}
                    placeholder="Ej: Pantalla LED P2.9 High Definition calibrada para visuales..."
                    className="mt-1 text-xs h-8 bg-[var(--card)]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[var(--text-main)] flex items-center gap-1">
                    <Flame className="h-3 w-3 text-gold" /> Efectos Especiales (FX)
                  </label>
                  <Input
                    value={fx}
                    onChange={(e) => setFx(e.target.value)}
                    placeholder="Ej: Criojets CO2 y chispas frías Sparkular..."
                    className="mt-1 text-xs h-8 bg-[var(--card)]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[var(--text-main)] flex items-center gap-1">
                    <Layers className="h-3 w-3 text-gold" /> Montaje & Rigging
                  </label>
                  <Input
                    value={rigging}
                    onChange={(e) => setRigging(e.target.value)}
                    placeholder="Ej: Estructura Truss de aluminio pulido..."
                    className="mt-1 text-xs h-8 bg-[var(--card)]"
                  />
                </div>
              </div>
            </div>

            {/* 4. Switch de Visibilidad */}
            <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)]">
              <div>
                <span className="block text-xs font-semibold text-[var(--text-main)]">
                  Mostrar en la Web Pública
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Si está activado, la foto aparecerá inmediatamente en /galeria y en el home.
                </span>
              </div>
              <Switch checked={active} onCheckedChange={setActive} />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="text-xs"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={saving || uploading}
                className="bg-gold text-ink font-semibold hover:bg-gold-light"
              >
                {saving ? "Guardando..." : editingItem ? "Actualizar Foto" : "Guardar Foto"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmar Eliminación */}
      <Dialog
        open={deleteConfirmId !== null}
        onOpenChange={(v) => !v && setDeleteConfirmId(null)}
      >
        <DialogContent className="max-w-md bg-[var(--card)] border-[var(--border-subtle)]">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-[var(--text-main)] flex items-center gap-2 text-red-500">
              <AlertCircle className="h-5 w-5" /> ¿Eliminar esta foto?
            </DialogTitle>
            <DialogDescription className="text-xs text-[var(--text-muted)] pt-2">
              Esta acción quitará la fotografía y su ficha técnica de la galería pública. Puedes volver a subirla en cualquier momento.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 pt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteConfirmId(null)}
              className="text-xs"
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
              className="text-xs"
            >
              Sí, eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
