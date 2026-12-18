import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { AuthControls } from "@/components/auth/AuthControls";

export const metadata: Metadata = {
  title: {
    default: "GameVault",
    template: "%s | GameVault",
  },
  description:
    "Explora i organitza la teva col·lecció personal de videojocs amb GameVault.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ca" className="h-full">
      <body className="min-h-full text-zinc-100 antialiased">
        <AuthProvider>
          <div className="flex min-h-screen flex-col">
            <header className="sticky top-0 z-30 border-b border-violet-500/10 bg-zinc-950/80 backdrop-blur-xl">
              <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
                <Link
                  href="/"
                  className="group inline-flex items-center gap-3 outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
                  aria-label="Anar a l'inici de GameVault"
                >
                  <span className="relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-500 to-violet-700 text-sm font-black text-white shadow-lg shadow-violet-950/40 ring-1 ring-white/10 transition duration-300 group-hover:scale-105 group-hover:shadow-violet-900/40">
                    <span className="relative z-10">GV</span>
                    <span className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.25),transparent_45%)]" />
                  </span>
                  <span className="flex flex-col leading-none">
                    <span className="text-lg font-semibold tracking-tight text-zinc-50">
                      Game<span className="text-violet-300">Vault</span>
                    </span>
                    <span className="mt-1 hidden text-[11px] tracking-wide text-zinc-400 sm:block">
                      La teva biblioteca de jocs
                    </span>
                  </span>
                </Link>

                <div className="flex items-center gap-2 sm:gap-4">
                  <nav aria-label="Navegació principal">
                    <ul className="flex items-center gap-1 text-sm font-medium sm:gap-2">
                      <li>
                        <Link
                          href="/"
                          className="rounded-lg px-3 py-2 text-zinc-300 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                        >
                          Catàleg
                        </Link>
                      </li>
                      <li className="sm:hidden">
                        <Link
                          href="/coleccio"
                          className="rounded-lg px-3 py-2 text-zinc-300 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                        >
                          Col·lecció
                        </Link>
                      </li>
                    </ul>
                  </nav>
                  <AuthControls />
                </div>
              </div>
            </header>

            <div className="flex-1">{children}</div>

            <footer className="border-t border-white/5 bg-zinc-950/60">
              <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-zinc-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-violet-600/20 text-[10px] font-bold text-violet-200 ring-1 ring-violet-400/20">
                    GV
                  </span>
                  <p>© 2026 GameVault. Projecte acadèmic DAW.</p>
                </div>
                <p className="text-zinc-500">La teva biblioteca de videojocs, en un sol lloc.</p>
              </div>
            </footer>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
