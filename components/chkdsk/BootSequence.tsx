"use client";

interface BootSequenceProps {
  bootDone: boolean;
  bootLines: string[];
  bootStep: number;
  onSkipBoot: () => void;
}

const RAM_STEPS = ["128K", "256K", "384K", "512K", "640K OK"];

export function BootSequence({
  bootDone,
  bootLines,
  bootStep,
  onSkipBoot,
}: BootSequenceProps) {
  const pct = bootDone
    ? 100
    : Math.min(
        100,
        Math.round(((bootStep + 1) / Math.max(1, bootLines.length)) * 100)
      );

  const ramValue = RAM_STEPS[Math.min(bootStep, RAM_STEPS.length - 1)];

  if (!bootDone) {
    return (
      <div
        role="region"
        aria-label="System boot sequence"
        className="fixed inset-0 z-50 bg-[#050807] flex items-center justify-center p-4"
      >
        <div className="crt-beam-expand crt-panel max-w-xl w-full p-6 border-2 border-[#39FF88] flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-[#244031] pb-2.5 text-xs">
            <span className="font-bold text-[#39FF88] tracking-widest crt-glow-green">
              AWARD MODULAR BIOS v4.51PG // SIDE-B (1998)
            </span>
            <span className="text-[#00E5FF] font-bold">
              MEM: {ramValue}
            </span>
          </div>

          <div className="flex flex-col gap-1.5 min-h-[112px] text-xs font-mono" aria-live="polite">
            {bootLines.slice(0, Math.max(1, bootStep + 1)).map((line, idx) => (
              <div
                key={idx}
                className={`term-line-enter ${
                  idx === bootStep
                    ? "text-[#FFB000] font-bold crt-glow"
                    : "text-[#39FF88]/90"
                }`}
              >
                &gt; {line}
                {idx === bootStep && (
                  <span className="crt-cursor inline-block ml-1 text-[#39FF88]" aria-hidden="true">
                    █
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-[#82948A]">
            <span className="shrink-0 font-bold text-[#00E5FF]">BOOT</span>
            <div className="flex-1 h-2.5 bg-[#050807] border border-[#244031] overflow-hidden">
              <div
                className="h-full bg-[#39FF88] progress-shimmer transition-all duration-200 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="w-10 text-right font-bold text-[#39FF88]">{pct}%</span>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-[#244031] text-[11px]">
            <span className="text-[#82948A]">
              WAKING ARCHIVAL WORKSTATION...
            </span>
            <button
              type="button"
              onClick={onSkipBoot}
              className="retro-btn px-3 py-1.5 border border-[#FFB000] text-[#FFB000] hover:bg-[#FFB000] hover:text-[#050807] font-bold cursor-pointer min-h-[36px]"
            >
              [SPACE] SKIP BOOT
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="System boot sequence"
      className="crt-panel px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
    >
      <div className="text-[#39FF88] crt-glow-green flex flex-wrap items-center gap-2">
        <span
          className="inline-block w-2 h-2 bg-[#39FF88] sector-pulse"
          aria-hidden="true"
        />
        <span className="px-1.5 py-0.5 bg-[#39FF88] text-[#050807] font-bold text-[10px] tracking-wider">
          SIDE-B SYSTEM ONLINE
        </span>
        <span>
          POST OK — 640K VERIFIED · BAD SECTOR 404 ISOLATED · CHKDSK READY
        </span>
      </div>
      <span className="text-[10px] text-[#00E5FF] font-bold">
        BIOS: VERIFIED
      </span>
    </section>
  );
}
