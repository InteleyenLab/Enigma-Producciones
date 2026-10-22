import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#0b0a08] text-[#f4efe4] px-4 text-center">
      <div className="max-w-md space-y-4">
        <h1 className="font-display text-4xl font-extrabold text-[#c9a227]">404</h1>
        <h2 className="text-xl font-bold text-[#f4efe4]">Página no encontrada</h2>
        <p className="text-sm text-[#a89c82]">
          La página que buscas no existe o ha sido movida.
        </p>
        <Link
          href="/"
          className="inline-block rounded-xl bg-[#c9a227] hover:bg-[#8f7117] text-[#0b0a08] font-bold px-6 py-2.5 text-sm transition"
        >
          Volver al Inicio
        </Link>
      </div>
    </main>
  );
}
