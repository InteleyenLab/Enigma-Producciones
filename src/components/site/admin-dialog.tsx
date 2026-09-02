"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LockKeyhole, LogOut, ShieldCheck } from "lucide-react";
import { useLang } from "@/components/lang-provider";
import { LeadsManager } from "@/components/admin/leads-manager";
import { ServicesManager } from "@/components/admin/services-manager";
import { GalleryManager } from "@/components/admin/gallery-manager";

/** Panel de administración: login por contraseña + pestañas
 *  Cotizaciones / Servicios / Galería con CRUD completo. */
export function AdminDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { t } = useLang();
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    setBusy(true);
    setError(false);
    try {
      const r = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (r.ok) {
        setAuthed(true);
        setPassword("");
      } else {
        setError(true);
      }
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  const logout = () => {
    setAuthed(false);
    setPassword("");
  };

  // Al cerrar el diálogo se vuelve a pedir contraseña en la próxima apertura
  const handleOpenChange = (v: boolean) => {
    if (!v) {
      setAuthed(false);
      setPassword("");
      setError(false);
    }
    onOpenChange(v);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[86svh] overflow-y-auto border-gold/25 bg-card sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display tracking-wide">
            <ShieldCheck className="h-5 w-5 text-gold" aria-hidden />
            {t.admin.title}
          </DialogTitle>
          <DialogDescription className="sr-only">{t.admin.title}</DialogDescription>
        </DialogHeader>

        {!authed ? (
          <form onSubmit={login} className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="admin-pass" className="text-sm text-foreground/80">
                {t.admin.password}
              </Label>
              <Input
                id="admin-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 border-gold/30 bg-background/60"
                autoFocus
                autoComplete="current-password"
              />
              {error && <p className="text-sm text-destructive">{t.admin.wrongPass}</p>}
            </div>
            <Button
              type="submit"
              disabled={busy}
              className="h-11 w-full rounded-full bg-gold font-semibold text-ink hover:bg-gold-light"
            >
              <LockKeyhole className="mr-2 h-4 w-4" aria-hidden />
              {busy ? "…" : t.admin.login}
            </Button>
          </form>
        ) : (
          <Tabs defaultValue="leads" className="mt-2">
            <div className="flex items-center justify-between gap-3">
              <TabsList className="bg-muted">
                <TabsTrigger value="leads">{t.admin.tabs.leads}</TabsTrigger>
                <TabsTrigger value="services">{t.admin.tabs.services}</TabsTrigger>
                <TabsTrigger value="gallery">{t.admin.tabs.gallery}</TabsTrigger>
              </TabsList>
              <Button
                variant="outline"
                size="sm"
                onClick={logout}
                className="rounded-full border-gold/30 text-foreground/75 hover:text-gold"
              >
                <LogOut className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                {t.admin.logout}
              </Button>
            </div>
            <TabsContent value="leads" className="mt-5">
              <LeadsManager />
            </TabsContent>
            <TabsContent value="services" className="mt-5">
              <ServicesManager />
            </TabsContent>
            <TabsContent value="gallery" className="mt-5">
              <GalleryManager />
            </TabsContent>
          </Tabs>
        )}
      </DialogContent>
    </Dialog>
  );
}
