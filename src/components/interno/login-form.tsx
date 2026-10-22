"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock, User, Eye, EyeOff, Loader2, ShieldCheck, KeyRound } from "lucide-react";
import { saveClientSessionToken, getClientSessionToken } from "@/lib/interno-client";

export function LoginForm() {
  const router = useRouter();
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Si ya existe un token válido previo en storage o URL, redirigir directamente al panel
  useEffect(() => {
    const existing = getClientSessionToken();
    if (existing) {
      fetch(`/api/interno/session?s=${encodeURIComponent(existing)}`)
        .then((r) => r.json())
        .then((d) => {
          if (d?.authenticated) {
            router.push(`/interno/dashboard?s=${encodeURIComponent(existing)}`);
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

      const target = d.token
        ? `/interno/dashboard?s=${encodeURIComponent(d.token)}`
        : "/interno/dashboard";
      router.push(target);
      router.refresh();
    } catch {
      setError("No se pudo conectar. Intenta de nuevo.");
      setLoading(false);
    }
  }

  const inputCls =
    "w-full rounded-xl border border-[#c9a227]/30 !bg-[#0b0a08] px-3.5 py-2.5 pl-10 text-sm !text-[#f4efe4] placeholder:!text-[#a89c82]/70 outline-none focus:border-[#c9a227] focus:ring-1 focus:ring-[#c9a227]/40 transition";

  return (
    <div className="space-y-4 text-[#f4efe4]">
      {/* Credenciales de Superadministrador con la estética oficial de la marca ENIGMA */}
      <div className="rounded-xl border border-[#c9a227]/25 !bg-[#0d0c09] p-3.5 text-xs space-y-2.5 shadow-inner">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#c9a227] shrink-0" />
            <span className="font-bold !text-[#f4efe4]">Acceso Privado · Superadministrador</span>
          </div>
          <button
            type="button"
            onClick={autofill}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#c9a227] px-2.5 py-1 text-[11px] font-bold text-[#0b0a08] hover:bg-[#e8cf7a] transition cursor-pointer shadow-xs active:scale-95"
          >
            <KeyRound className="h-3 w-3" />
            Autocompletar
          </button>
        </div>
        <div className="space-y-1 rounded-lg border border-[#c9a227]/15 !bg-[#0b0a08] p-2.5 font-mono text-[11px] !text-[#a89c82]">
          <p>
            Usuario: <strong className="!text-[#f4efe4] font-semibold">enigma</strong>
          </p>
          <p>
            Contraseña: <strong className="!text-[#f4efe4] font-semibold">EnigmaCotizas2026</strong>
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4" autoComplete="off" suppressHydrationWarning>
        <div className="relative" suppressHydrationWarning>
          <User
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c9a227]"
            aria-hidden
          />
          <input
            type="text"
            value={user}
            onChange={(e) => setUser(e.target.value)}
            placeholder="Usuario asignado"
            className={inputCls}
            required
            autoFocus
            suppressHydrationWarning
          />
        </div>
        <div className="relative" suppressHydrationWarning>
          <Lock
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#c9a227]"
            aria-hidden
          />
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
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a89c82] hover:text-[#f4efe4] transition cursor-pointer"
            aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
            tabIndex={-1}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-950/40 px-3 py-2 text-xs text-red-400 font-medium"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c9a227] via-[#e8cf7a] to-[#c9a227] hover:brightness-110 px-4 py-2.5 text-sm font-bold text-[#0b0a08] transition active:scale-[0.98] disabled:opacity-60 cursor-pointer shadow-lg shadow-[#c9a227]/20"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {loading ? "Verificando credenciales…" : "Ingresar al Cotizador"}
        </button>
      </form>
    </div>
  );
}
