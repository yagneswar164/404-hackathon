"use client";

interface BootSequenceProps {
  bootDone: boolean;
  bootLines: string[];
  bootStep: number;
  onSkipBoot: () => void;
}

export function BootSequence({
  bootDone,
  bootLines,
  bootStep,
  onSkipBoot,
}: BootSequenceProps) {
  return (
    <section
      aria-label="System boot sequence"
      className="crt-panel px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
    >
      <div className="flex flex-col gap-0.5 min-w-0" aria-live="polite">
        {!bootDone ? (
          bootLines.slice(0, Math.max(1, bootStep + 1)).map((line, idx) => (
            <div
              key={idx}
              className={
                idx === bootStep
                  ? "text-[#ffcf7b] font-bold"
                  : "text-[#9dff7a]/80"
              }
            >
              &gt; {line}
            </div>
          ))
        ) : (
          <div className="text-[#9dff7a]">
            &gt; POST OK — 640K VERIFIED · BAD SECTOR 404 ISOLATED · CHKDSK READY
          </div>
        )}
      </div>
      {!bootDone && (
        <button
          type="button"
          onClick={onSkipBoot}
          className="px-2.5 py-1 border border-[#ffcf7b] text-[#ffcf7b] hover:bg-[#ffcf7b] hover:text-[#1a1a16] font-bold cursor-pointer min-h-[32px] shrink-0"
        >
          [SPACE] SKIP BOOT
        </button>
      )}
    </section>
  );
}
