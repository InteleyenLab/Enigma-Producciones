// Carga la configuración del cotizador desde la BD con valores por defecto seguros.
import { db } from "@/lib/db";
import type { CotizadorSettings } from "@/lib/quote";

export const SETTING_KEYS = [
  "terms_default",
  "iva_rate",
  "validity_days",
  "company_name",
  "company_manager",
  "company_role",
  "company_phone",
  "company_email",
  "company_web",
  "company_city",
  "google_sheets_url",
  "google_sheets_last_sync",
] as const;

export const DEFAULT_TERMS_TEXT = [
  "La propuesta se hará efectiva al cancelar el 30% inicial del valor total. El otro 70% se recibirá 7 días antes del evento.",
  "Esta propuesta tiene validez de 15 días a partir de su fecha de expedición.",
  "La cena de staff deberá ser suministrada por el contratante.",
  "La propuesta cubre 8 horas de servicio.",
  "Se requiere de un día previo de montaje.",
].join("\n");

export const DEFAULT_SETTINGS: Record<string, string> = {
  terms_default: DEFAULT_TERMS_TEXT,
  iva_rate: "19",
  validity_days: "15",
  company_name: "ENIGMA Producciones",
  company_manager: "Carlos Antonio Puello Castellón",
  company_role: "Gerente ENIGMA Producciones",
  company_phone: "320 535 1642 · 656 5010 · 653 0298",
  company_email: "Enigmaproduccionescartagena@hotmail.com",
  company_web: "www.enigmaproducciones.com",
  company_city: "Cartagena – Colombia",
  google_sheets_url: "",
  google_sheets_last_sync: "",
};

/** Lee todas las configuraciones y las devuelve tipadas para el editor y el PDF. */
export async function loadSettings(): Promise<CotizadorSettings & { raw: Record<string, string> }> {
  const rows = await db.appSetting.findMany().catch(() => []);
  const map: Record<string, string> = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    if ((SETTING_KEYS as readonly string[]).includes(r.key)) map[r.key] = r.value;
  }
  const ivaRate = Math.min(50, Math.max(0, Number(map.iva_rate) || 0));
  const validityDays = Math.min(365, Math.max(1, Math.round(Number(map.validity_days) || 15)));
  return {
    ivaRate,
    validityDays,
    termsDefault: map.terms_default,
    company: {
      name: map.company_name,
      manager: map.company_manager,
      role: map.company_role,
      phone: map.company_phone,
      email: map.company_email,
      web: map.company_web,
      city: map.company_city,
    },
    raw: map,
  };
}
