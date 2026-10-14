import { redirect } from "next/navigation";

// Redirige al cotizador oficial. Las cotizaciones son privadas
// y solo se accede mediante el enlace secreto individual /cotizacion/[token].
export default function CotizacionesPage() {
  redirect("/cotizador");
}
