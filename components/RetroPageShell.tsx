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
    <div className="relative min-h-screen bg-[#1a1a16] text-[#ffcf7b] flex flex-col">
      <div
        className="crt-scanlines pointer-events-none fixed inset-0 z-40"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-5xl flex-1 flex flex-col px-3 py-4 sm:px-6 sm:py-6 gap-3">
        {/* Top CRT Status Bar */}
        <header className="crt-panel px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-bold tracking-wider">
            <span className="inline-block bg-[#ffcf7b] text-[#1a1a16] px-1.5 py-0.5">
              SIDE-B
            </span>
            <span>ARCHIVE WORKSTATION v2.4</span>
          </div>
          <div className="flex items-center gap-3 text-[#b8ab8e]">
            <span>{volumeLabel}</span>
            <span className="border border-[#9dff7a] text-[#9dff7a] px-1.5 py-0.5">
              {statusText}
            </span>
          </div>
        </header>

        {/* Directory Navigation Bar */}
        <nav
          aria-label="Primary volume directories"
          className="crt-panel px-3 py-2 flex flex-wrap items-center gap-1.5 text-xs"
        >
          <span className="text-[#b8ab8e] mr-1 uppercase tracking-wider">
            MOUNT:
          </span>
          {ROUTE_REGISTRY.map((route) => {
            const isActive = route.path === activePath;
            return (
              <Link
                key={route.path}
                href={route.path}
                aria-current={isActive ? "page" : undefined}
                className={`px-2.5 py-1.5 border transition-colors ${
                  isActive
                    ? "bg-[#ffcf7b] text-[#1a1a16] border-[#ffcf7b] font-bold"
                    : "border-[#666258] text-[#ffcf7b] hover:border-[#ffcf7b] hover:bg-[#2c2b22]"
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
        <footer className="crt-panel px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#b8ab8e]">
          <span>FILE 04-C // OLD COMPUTER // INSERT DISK 404</span>
          <Link
            href="/projects/lost-prototype"
            className="text-[#ffcf7b] underline underline-offset-4 hover:text-[#9dff7a]"
          >
            Simulate Missing Sector (404)
          </Link>
        </footer>
      </div>
    </div>
  );
}
