import Link from "next/link";
import { RetroPageShell } from "@/components/RetroPageShell";
import { ROUTE_REGISTRY } from "@/lib/routes";

export default function HomePage() {
  return (
    <RetroPageShell activePath="/" volumeLabel="VOLUME: SIDE-A (PRIMARY)">
      <section className="crt-panel p-4 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#666258] pb-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#b8ab8e]">
              BOOT SECTOR // 1998-11-29
            </p>
            <h1 className="text-xl sm:text-2xl font-bold tracking-wide text-[#ffcf7b] mt-1">
              SIDE-B RETRO ARCHIVE &amp; RECOVERY SYSTEM
            </h1>
          </div>
          <span className="text-xs px-2 py-1 border border-[#9dff7a] text-[#9dff7a]">
            6/6 SECTORS HEALTHY
          </span>
        </div>

        <p className="text-sm leading-relaxed text-[#ffcf7b] max-w-2xl">
          Welcome to <span className="text-[#9dff7a]">SIDE-B</span>, a
          late-1990s amber-phosphor archive preserving salvaged experiments,
          system logs, and hardware notes. Every verified directory below is
          mounted and ready.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/archive"
            className="px-4 py-2.5 bg-[#ffcf7b] text-[#1a1a16] font-bold text-sm hover:bg-[#9dff7a] transition-colors"
          >
            Open /archive
          </Link>
          <Link
            href="/projects/lost-prototype"
            className="px-4 py-2.5 border-2 border-[#666258] text-[#ffcf7b] text-sm hover:border-[#ffcf7b] hover:bg-[#2c2b22] transition-colors"
          >
            Test Missing URL (/projects/lost-prototype → 404)
          </Link>
        </div>
      </section>

      <section className="crt-panel p-4 sm:p-5">
        <h2 className="text-xs uppercase tracking-widest text-[#b8ab8e] mb-3">
          MOUNTED DIRECTORY TREE (A:\)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {ROUTE_REGISTRY.map((route) => (
            <Link
              key={route.path}
              href={route.path}
              className="border border-[#666258] bg-[#1a1a16] p-3 hover:border-[#ffcf7b] hover:bg-[#2c2b22] transition-colors flex flex-col gap-1"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#ffcf7b]">
                  [DIR] {route.path}
                </span>
                <span className="text-[#9dff7a]">OK</span>
              </div>
              <div className="text-xs font-semibold text-[#b8ab8e]">
                {route.title}
              </div>
              <p className="text-xs text-[#b8ab8e] leading-snug">
                {route.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </RetroPageShell>
  );
}
