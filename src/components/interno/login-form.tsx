"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock, User, Eye, EyeOff, Loader2 } from "lucide-react";
import { saveClientSessionToken, getClientSessionToken } from "@/lib/interno-client";

export function LoginForm() {
  const router = useRouter();
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Si ya existe un token válido previo en storage o URL, ofrece continuar directo
  useEffect(() => {
    const existing = getClientSessionToken();
    if (existing) {
      fetch(`/api/interno/session?s=${encodeURIComponent(existing)}`)
        .then((r) => r.json())
        .then((d) => {
          if (d?.authenticated) {
            router.push(`/interno/panel?s=${encodeURIComponent(existing)}`);
          }
        })
        .catch(() => {});
    }
  }, [router]);

  function autofill() {
    setUser("enigma");
    setPassword("EnigmaCotizas2026");
    setError("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const r = await fetch("/api/interno/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, password }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        setError(d.error || "Credenciales incorrectas");
        setLoading(false);
        return;
      }

      if (d.token) {
        saveClientSessionToken(d.token);
      }

      // Si el navegador corre dentro de un iframe que bloquea cookies de terceros,
      // el token en URL garantiza autenticación inmediata.
      const target = d.token ? `/interno/panel?s=${encodeURIComponent(d.token)}` : "/interno/panel";
      router.push(target);
      router.refresh();
    } catch {
      setError("No se pudo conectar. Intenta de nuevo.");
      setLoading(false);
    }
  }

  const inputCls =
    "w-full rounded-md border border-[var(--line)] bg-[#16130e] px-3 py-2.5 pl-10 text-sm text-[#f4efe4] placeholder:text-[#f4efe4]/30 outline-none focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold)]/40 transition";

  return (
    <div className="space-y-4">
      {/* Tarjeta de credenciales de acceso para testing y administración */}
      <div className="rounded-lg border border-[var(--gold)]/30 bg-[var(--gold)]/5 p-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold text-[var(--gold)]">Credenciales de acceso:</span>
          <button
            type="button"
            onClick={autofill}
            className="rounded bg-[var(--gold)]/20 px-2 py-0.5 font-medium text-[var(--gold)] hover:bg-[var(--gold)] hover:text-[#0b0a08] transition cursor-pointer"
          >
            ⚡ Autocompletar
          </button>
        </div>
        <div className="mt-2 space-y-1 font-mono text-[11px] text-[#f4efe4]/85">
          <p><span className="text-[#f4efe4]/50">Usuario:</span> <strong className="text-[var(--gold)]">enigma</strong></p>
          <p><span className="text-[#f4efe4]/50">Contraseña:</span> <strong className="text-[var(--gold)]">EnigmaCotizas2026</strong></p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4" autoComplete="off" suppressHydrationWarning>
        <div className="relative" suppressHydrationWarning>
          <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--gold)]/70" aria-hidden />
          <input
            type="text"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            placeholder="Usuario"
            className={inputCls}
            required
            autoFocus
            suppressHydrationWarning
          />
        </div>
        <div className="relative" suppressHydrationWarning>
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--gold)]/70" aria-hidden />
          <input
            type={show ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña"
            className={inputCls + " pr-10"}
            required
            suppressHydrationWarning
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#f4efe4]/40 hover:text-[var(--gold)] transition cursor-pointer"
            aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
            tabIndex={-1}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {error && (
          <p role="alert" className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-[var(--gold)] px-4 py-2.5 text-sm font-semibold text-[#0b0a08] transition hover:bg-[var(--gold-light)] disabled:opacity-60 cursor-pointer shadow-sm"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {loading ? "Verificando…" : "Ingresar al cotizador"}
        </button>
      </form>
    </div>
  );
}
