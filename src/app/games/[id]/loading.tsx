export default function LoadingGameDetail() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="animate-pulse">
        <div className="h-5 w-32 rounded bg-zinc-800" />
        <div className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/60">
          <div className="border-b border-white/10 px-6 py-8 sm:px-10 sm:py-10">
            <div className="h-6 w-36 rounded-full bg-zinc-800" />
            <div className="mt-6 h-12 w-3/4 max-w-lg rounded-lg bg-zinc-800" />
            <div className="mt-6 flex gap-3">
              <div className="h-10 w-24 rounded-full bg-zinc-800" />
              <div className="h-10 w-28 rounded-full bg-zinc-800" />
            </div>
          </div>
          <div className="grid gap-8 px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-[2fr_1fr]">
            <div className="space-y-3">
              <div className="h-4 w-24 rounded bg-zinc-800" />
              <div className="h-4 w-full rounded bg-zinc-800" />
              <div className="h-4 w-full rounded bg-zinc-800" />
              <div className="h-4 w-5/6 rounded bg-zinc-800" />
            </div>
            <div className="h-56 rounded-2xl bg-zinc-800/80" />
          </div>
        </div>
      </div>
    </main>
  );
}
