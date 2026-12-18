import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-16 sm:px-6 lg:px-8">
      <section className="w-full rounded-3xl border border-violet-500/20 bg-zinc-900/70 p-8 text-center shadow-2xl shadow-black/30 sm:p-12">
        <p className="text-sm font-semibold tracking-[0.2em] text-violet-300 uppercase">
          Error 404
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
          Pàgina no trobada
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-zinc-300">
          No hem pogut trobar la pàgina que demanaves. Pots tornar al catàleg
          per continuar explorant videojocs.
        </p>
        <div className="mt-8 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
          >
            <span aria-hidden="true">←</span>
            Anar al catàleg
          </Link>
        </div>
      </section>
    </main>
  );
}
