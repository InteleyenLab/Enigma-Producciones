"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useLang } from "@/components/lang-provider";
import { waLink } from "@/lib/site-config";

/**
 * Botón flotante global de WhatsApp para la web pública.
 * Se oculta automáticamente en rutas privadas del panel (/interno).
 * Incluye área táctil accesible (56×56px), margen de seguridad y estado de presión.
 */
export function FloatingWhatsApp() {
  const pathname = usePathname();
  const { lang } = useLang();

  // No mostrar en el panel administrativo interno
  if (pathname.startsWith("/interno")) {
    return null;
  }

  const message =
    lang === "es"
      ? "¡Hola ENIGMA! Quiero cotizar un evento."
      : "Hi ENIGMA! I'd like a quote for an event.";

  return (
    <motion.a
      href={waLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={lang === "es" ? "Contactar por WhatsApp" : "Contact via WhatsApp"}
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1, type: "spring", stiffness: 260, damping: 20 }}
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.94 }}
      className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gold text-ink shadow-[0_4px_24px_rgba(201,162,39,0.42)] transition-shadow hover:bg-gold-light hover:shadow-[0_6px_32px_rgba(201,162,39,0.55)] focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-background"
    >
      <MessageCircle className="h-7 w-7" aria-hidden />
    </motion.a>
  );
}
