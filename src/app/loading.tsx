export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="animate-pulse space-y-6">
        <div className="rounded-3xl border border-white/10 bg-zinc-900/60 p-8 sm:p-10">
          <div className="h-6 w-32 rounded-full bg-zinc-800" />
          <div className="mt-6 h-10 w-3/4 max-w-xl rounded-lg bg-zinc-800" />
          <div className="mt-4 h-4 w-full max-w-2xl rounded bg-zinc-800" />
          <div className="mt-2 h-4 w-2/3 max-w-xl rounded bg-zinc-800" />
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="h-24 rounded-2xl bg-zinc-800/80" />
            <div className="h-24 rounded-2xl bg-zinc-800/80" />
            <div className="h-24 rounded-2xl bg-zinc-800/80" />
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-5">
          <div className="h-24 rounded-xl bg-zinc-800/80" />
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-64 rounded-2xl border border-white/10 bg-zinc-900/60"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
