"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Toaster } from "@/components/ui/toaster";

// Pantalla de acceso al editor (ventana independiente).
export function EditorLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const login = async () => {
    if (!password || busy) return;
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (r.ok) {
        router.refresh(); // re-renderiza la página servidor con la cookie nueva
      } else {
        setError("Contraseña incorrecta");
        setBusy(false);
      }
    } catch {
      setError("No se pudo conectar. Intenta de nuevo.");
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b0a08] px-4">
      <Toaster />
      <div className="w-full max-w-sm rounded-2xl border border-[#c9a227]/30 bg-[#141210] p-8 shadow-2xl shadow-black/60">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#c9a227]/40 bg-[#c9a227]/10">
          <Lock className="h-7 w-7 text-[#c9a227]" aria-hidden />
        </div>
        <h1 className="mt-5 text-center font-serif text-2xl font-semibold tracking-wide text-[#f4e2a0]">
          ENIGMA · Editor del sitio
        </h1>
        <p className="mt-2 text-center text-sm text-white/50">
          Panel privado para administrar todo el contenido, el diseño y las animaciones.
        </p>

        <div className="mt-6 space-y-3">
          <Input
            type="password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && login()}
            placeholder="Contraseña de administrador"
            className="h-11 border-[#c9a227]/30 bg-[#0b0a08]/60 text-center text-white placeholder:text-white/30"
            aria-label="Contraseña de administrador"
          />
          {error && <p className="text-center text-sm text-red-400">{error}</p>}
          <Button
            onClick={login}
            disabled={busy}
            className="h-11 w-full rounded-full bg-[#c9a227] font-semibold text-[#141210] hover:bg-[#dcbb45]"
          >
            {busy ? "Entrando…" : "Entrar al editor"}
          </Button>
        </div>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-white/35">
          <Sparkles className="h-3 w-3" aria-hidden />
          La sesión dura 7 días en este navegador
        </p>
      </div>
    </div>
  );
}
