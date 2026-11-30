import Link from "next/link";
import { RetroPageShell } from "@/components/RetroPageShell";
import { ROUTE_REGISTRY } from "@/lib/routes";

export default function HomePage() {
  return (
    <RetroPageShell activePath="/" volumeLabel="VOLUME: SIDE-A (PRIMARY)">
      <section className="crt-panel p-4 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#244031] pb-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#82948A]">
              BOOT SECTOR // 1998-11-29
            </p>
            <h1 className="crt-glow text-xl sm:text-2xl font-bold tracking-wide text-[#FFB000] mt-1">
              SIDE-B RETRO ARCHIVE &amp; RECOVERY SYSTEM
              <span className="crt-cursor inline-block ml-1.5 text-[#39FF88]" aria-hidden="true">
                █
              </span>
            </h1>
          </div>
          <span className="text-xs px-2 py-1 border border-[#39FF88] text-[#39FF88] sector-pulse">
            6/6 SECTORS HEALTHY
          </span>
        </div>

        <p className="text-sm leading-relaxed text-[#FFB000] max-w-2xl">
          Welcome to <span className="text-[#39FF88] font-bold">SIDE-B</span>, a
          late-1990s phosphor archive preserving salvaged experiments,
          system logs, and hardware notes. Every verified directory below is
          mounted and ready.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/archive"
            className="retro-btn px-4 py-2.5 bg-[#39FF88] text-[#050807] font-bold text-sm hover:bg-[#FFB000]"
          >
            Open /archive
          </Link>
          <Link
            href="/showcase"
            className="retro-btn px-4 py-2.5 border-2 border-[#FFB000] text-[#FFB000] font-bold text-sm hover:bg-[#FFB000] hover:text-[#050807]"
          >
            Project Showcase (/showcase)
          </Link>
          <Link
            href="/projects/lost-prototype"
            className="retro-btn px-4 py-2.5 border-2 border-[#00E5FF] text-[#00E5FF] text-sm hover:bg-[#00E5FF] hover:text-[#050807] font-bold"
          >
            Test Missing URL (/projects/lost-prototype → 404)
          </Link>
        </div>
      </section>

      <section className="crt-panel p-4 sm:p-5">
        <h2 className="text-xs uppercase tracking-widest text-[#82948A] mb-3">
          MOUNTED DIRECTORY TREE (A:\)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {ROUTE_REGISTRY.map((route, idx) => (
            <Link
              key={route.path}
              href={route.path}
              style={{ animationDelay: `${idx * 45}ms` }}
              className="retro-btn term-line-enter border border-[#244031] bg-[#050807] p-3 hover:border-[#39FF88] hover:bg-[#09150f] flex flex-col gap-1"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#FFB000]">
                  [DIR] {route.path}
                </span>
                <span className="text-[#39FF88] font-bold">OK</span>
              </div>
              <div className="text-xs font-semibold text-[#00E5FF]">
                {route.title}
              </div>
              <p className="text-xs text-[#82948A] leading-snug">
                {route.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </RetroPageShell>
  );
}
