import Link from "next/link";
import { ReactNode } from "react";
import { ROUTE_REGISTRY } from "@/lib/routes";

interface RetroPageShellProps {
  activePath: string;
  volumeLabel?: string;
  statusText?: string;
  children: ReactNode;
}

export function RetroPageShell({
  activePath,
  volumeLabel = "VOLUME: SIDE-A",
  statusText = "HTTP 200 OK",
  children,
}: RetroPageShellProps) {
  return (
    <div className="relative min-h-screen bg-[#050807] text-[#FFB000] flex flex-col">
      <div
        className="crt-circuit-grid pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      />
      <div
        className="crt-scanlines pointer-events-none fixed inset-0 z-40"
        aria-hidden="true"
      />
      <div
        className="crt-light-band pointer-events-none fixed inset-x-0 top-0 z-30"
        aria-hidden="true"
      />
      <div
        className="crt-noise pointer-events-none fixed inset-0 z-30"
        aria-hidden="true"
      />
      <div
        className="crt-vignette pointer-events-none fixed inset-0 z-30"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
        aria-hidden="true"
      >
        <span className="crt-dust absolute top-[18%] left-[12%] w-1 h-1 bg-[#39FF88]/40 rounded-full" />
        <span
          className="crt-dust absolute top-[44%] left-[80%] w-1 h-1 bg-[#FFB000]/35 rounded-full"
          style={{ animationDelay: "2.1s" }}
        />
        <span
          className="crt-dust absolute top-[72%] left-[26%] w-1 h-1 bg-[#00E5FF]/35 rounded-full"
          style={{ animationDelay: "4.2s" }}
        />
      </div>

      <div className="crt-power-on relative z-10 mx-auto w-full max-w-5xl flex-1 flex flex-col px-3 py-4 sm:px-6 sm:py-6 gap-3">
        {/* Top CRT Status Bar */}
        <header className="crt-panel px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-bold tracking-wider">
            <span className="inline-block bg-[#39FF88] text-[#050807] px-1.5 py-0.5">
              SIDE-B
            </span>
            <span className="text-[#FFB000]">ARCHIVE WORKSTATION v2.4</span>
          </div>
          <div className="flex items-center gap-3 text-[#82948A]">
            <span>{volumeLabel}</span>
            <span className="border border-[#39FF88] text-[#39FF88] px-1.5 py-0.5 crt-glow-green">
              {statusText}
            </span>
          </div>
        </header>

        {/* Directory Navigation Bar */}
        <nav
          aria-label="Primary volume directories"
          className="crt-panel px-3 py-2 flex flex-wrap items-center gap-1.5 text-xs"
        >
          <span className="text-[#82948A] mr-1 uppercase tracking-wider">
            MOUNT:
          </span>
          {ROUTE_REGISTRY.map((route) => {
            const isActive = route.path === activePath;
            return (
              <Link
                key={route.path}
                href={route.path}
                aria-current={isActive ? "page" : undefined}
                className={`retro-btn px-2.5 py-1.5 border ${
                  isActive
                    ? "bg-[#39FF88] text-[#050807] border-[#39FF88] font-bold"
                    : "border-[#244031] text-[#FFB000] hover:border-[#39FF88] hover:bg-[#09150f]"
                }`}
              >
                {route.path === "/" ? "/ (Home)" : route.path}
              </Link>
            );
          })}
        </nav>

        {/* Main Content */}
        <main className="flex-1 flex flex-col gap-3">{children}</main>

        {/* Footer */}
        <footer className="crt-panel px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#82948A]">
          <span>FILE 04-C // OLD COMPUTER // INSERT DISK 404</span>
          <Link
            href="/projects/lost-prototype"
            className="retro-btn px-2 py-0.5 border border-[#00E5FF]/50 text-[#00E5FF] hover:border-[#00E5FF] hover:bg-[#09150f]"
          >
            Simulate Missing Sector (404)
          </Link>
        </footer>
      </div>
    </div>
  );
}
