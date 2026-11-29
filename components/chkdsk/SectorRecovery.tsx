"use client";

import {
  BAD_SECTOR_INDEX,
  DAMAGE_SECTORS,
  SALVAGE_SECTORS,
} from "@/lib/diskData";
import { soundEngine } from "@/lib/sound";

const TOTAL_SECTORS = 64;
const SALVAGE_SET = new Set<number>(SALVAGE_SECTORS);

interface SectorRecoveryProps {
  diskSide: "A" | "B";
  isScanning: boolean;
  scanIndex: number;
  salvaged: number[];
  recoveringSectors: number[];
  sectorNote: string | null;
  allSalvaged: boolean;
  onSalvageSector: (sectorNum: number) => void;
  onResetSectors: () => void;
  onSetSectorNote: (note: string) => void;
  onPreviewRecovery: () => void;
}

export function SectorRecovery({
  diskSide,
  isScanning,
  scanIndex,
  salvaged,
  recoveringSectors,
  sectorNote,
  allSalvaged,
  onSalvageSector,
  onResetSectors,
  onSetSectorNote,
  onPreviewRecovery,
}: SectorRecoveryProps) {
  const diagnosticMsg = isScanning
    ? `DIAGNOSTIC: SURFACE SCANNING BLOCK ${Math.max(1, scanIndex + 1)}/64...`
    : recoveringSectors.length > 0
    ? `DIAGNOSTIC: REASSEMBLING ORPHAN BLOCK #${recoveringSectors[0]}...`
    : allSalvaged
    ? "DIAGNOSTIC: ALL 3 ORPHAN BLOCKS VERIFIED & RESTORED"
    : diskSide === "B"
    ? "DIAGNOSTIC: VOLUME B READY — SELECT #12, #27, #44 TO RECOVER"
    : "DIAGNOSTIC: CRITICAL BAD SECTOR 404 ON PRIMARY VOLUME";

  const recoveryPct = Math.round(
    (salvaged.length / SALVAGE_SECTORS.length) * 100
  );

  return (
    <>
      {/* 6-Sector Damage Map */}
      <div className="border border-[#244031] bg-[#050807] p-2.5 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-1 mb-0.5">
          <span className="text-[10px] uppercase tracking-wider text-[#82948A] font-bold">
            DAMAGE SECTOR REPORT
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-[#82948A]">
              HEALTHY · CORRUPTED · RECOVERED
            </span>
            {salvaged.length > 0 && (
              <button
                type="button"
                onClick={onResetSectors}
                className="retro-btn text-[9px] font-bold text-[#FFB000] border border-[#244031] px-1.5 py-0.5 hover:border-[#FFB000] cursor-pointer"
              >
                RESET SECTORS
              </button>
            )}
          </div>
        </div>

        <div className="text-[9px] font-bold text-[#00E5FF] border-l-2 border-[#00E5FF] pl-2 py-0.5">
          {diagnosticMsg}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {DAMAGE_SECTORS.map((ds) => {
            const fragmentNum = ds.fragment ? parseInt(ds.fragment, 10) : null;
            const isRecovered =
              fragmentNum !== null && salvaged.includes(fragmentNum);
            const isRecovering =
              fragmentNum !== null && recoveringSectors.includes(fragmentNum);
            const isAvailable =
              diskSide === "B" &&
              !isScanning &&
              ds.kind === "recoverable" &&
              !isRecovered &&
              !isRecovering;
            const isHealthy = diskSide === "B" && ds.kind === "missing";

            const bgColor =
              isRecovered || isHealthy
                ? "bg-[#39FF88]/15 border-[#39FF88] text-[#39FF88] sector-recovered-glow"
                : isRecovering
                ? "bg-[#FFB000]/25 border-[#FFB000] text-[#FFB000] sector-pulse"
                : ds.kind === "recoverable" && diskSide === "B"
                ? "bg-[#FFB000]/15 border-[#FFB000] text-[#FFB000]"
                : "bg-[#FF4545]/15 border-[#FF4545] text-[#FF4545] sector-glitch";

            const stateTag = isRecovered
              ? "RECOVERED"
              : isRecovering
              ? "RECOVERING..."
              : isHealthy
              ? "HEALTHY"
              : isAvailable
              ? "▶ SALVAGE"
              : "CORRUPTED";

            const handleSectorClick = () => {
              if (isAvailable && fragmentNum !== null) {
                onSalvageSector(fragmentNum);
              } else if (isRecovered && fragmentNum !== null) {
                soundEngine.play("fileOpen");
                onPreviewRecovery();
                onSetSectorNote(
                  `${ds.label} (${ds.addr}): RECOVERED — fragment #${fragmentNum} merged into RECOVERY_1998.TXT.`
                );
              } else if (isHealthy) {
                soundEngine.play("click");
                onSetSectorNote(
                  `${ds.label} (${ds.addr}): HEALTHY on Side-B backup directory.`
                );
              } else {
                soundEngine.play("error");
                onSetSectorNote(
                  ds.kind === "recoverable"
                    ? `${ds.label} (${ds.addr}): DAMAGED on Side-A. Insert Disk Side-B [F2] to salvage.`
                    : `${ds.label} (${ds.addr}): DAMAGED sector — unrecoverable. Salvage ORPHAN #12, #27, #44 on Side-B.`
                );
              }
            };

            return (
              <button
                key={ds.id}
                type="button"
                onClick={handleSectorClick}
                aria-label={
                  isAvailable
                    ? `Salvage ${ds.label} at ${ds.addr}`
                    : `${ds.label} at ${ds.addr} (${stateTag})`
                }
                className={`retro-btn flex flex-col items-center justify-center p-1.5 border text-center cursor-pointer hover:opacity-90 min-h-[48px] ${
                  isAvailable ? "sector-pulse" : ""
                } ${bgColor}`}
              >
                <span className="text-[9px] font-bold leading-tight">
                  {isRecovered ? "✓ " : ""}
                  {ds.label}
                </span>
                <span className="text-[8px] opacity-75">{ds.addr}</span>
                <span className="text-[8px] mt-0.5 font-bold">{stateTag}</span>
              </button>
            );
          })}
        </div>
        {sectorNote && (
          <div
            aria-live="polite"
            className="term-line-enter border border-[#244031] bg-[#09150f] px-2 py-1.5 text-[10px] text-[#FFB000]"
          >
            {sectorNote}
          </div>
        )}
      </div>

      {/* 8x8 Sector Platter Map */}
      <section aria-labelledby="sector-heading" className="crt-panel p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[#244031] pb-2 text-xs">
          <h2
            id="sector-heading"
            className="uppercase tracking-wider text-[#82948A] font-bold"
          >
            PLATTER SECTOR MAP (64 BLOCKS)
          </h2>
          {diskSide === "B" && (
            <span className="text-[#39FF88] font-bold crt-glow-green">
              SALVAGED: {salvaged.length}/{SALVAGE_SECTORS.length}
            </span>
          )}
        </div>

        {diskSide === "B" && (
          <div className="flex items-center gap-2 text-[10px] text-[#82948A]">
            <span>RECOVERY</span>
            <div className="flex-1 h-2 bg-[#050807] border border-[#244031] overflow-hidden">
              <div
                className="h-full bg-[#39FF88] progress-shimmer transition-all duration-300 ease-out"
                style={{ width: `${recoveryPct}%` }}
              />
            </div>
            <span className="text-[#39FF88] font-bold">{recoveryPct}%</span>
          </div>
        )}

        <div
          className="relative grid grid-cols-8 gap-1 overflow-hidden"
          role="group"
          aria-label="Disk sector map"
        >
          {isScanning && (
            <div
              className="sector-scan-beam pointer-events-none absolute inset-x-0 top-0 h-8 z-10"
              aria-hidden="true"
            />
          )}
          {Array.from({ length: TOTAL_SECTORS }, (_, i) => {
            const isBadOnA = diskSide === "A" && i === BAD_SECTOR_INDEX;
            const isSalvageTarget =
              diskSide === "B" && !isScanning && SALVAGE_SET.has(i);
            const isSalvagedDone = salvaged.includes(i);
            const isScanHead = isScanning && i <= scanIndex;

            if (isSalvageTarget) {
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => onSalvageSector(i)}
                  aria-label={`Salvage sector ${i}${
                    isSalvagedDone ? " (recovered)" : ""
                  }`}
                  className={`retro-btn aspect-square min-h-[28px] text-[9px] font-bold border flex items-center justify-center cursor-pointer ${
                    isSalvagedDone
                      ? "bg-[#39FF88] text-[#050807] border-[#39FF88] sector-recovered-glow"
                      : "bg-[#FFB000] text-[#050807] border-[#FFB000] sector-pulse hover:bg-[#39FF88]"
                  }`}
                >
                  {isSalvagedDone ? "✓" : `#${i}`}
                </button>
              );
            }

            let cellClass = "bg-[#050807] border-[#1f3328] text-[#82948A]";
            let label = "";

            if (isBadOnA) {
              cellClass =
                "bg-[#FF4545] text-[#050807] border-[#FF4545] font-bold sector-glitch";
              label = "404";
            } else if (isScanning && i === scanIndex) {
              cellClass =
                "bg-[#00E5FF]/40 border-[#00E5FF] text-[#00E5FF] sector-pulse";
            } else if (isScanHead) {
              cellClass = "bg-[#39FF88]/30 border-[#39FF88] text-[#39FF88]";
            } else if (i % 3 === 0 || i < 6) {
              cellClass = "bg-[#39FF88]/12 border-[#39FF88]/45 text-[#39FF88]";
            }

            return (
              <div
                key={i}
                aria-hidden={!isBadOnA}
                className={`aspect-square min-h-[24px] text-[8px] border flex items-center justify-center select-none ${cellClass}`}
              >
                {label}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#82948A] pt-1">
          <span className="flex items-center gap-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#39FF88]/40 border border-[#39FF88]" />
            Healthy
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#FF4545]" />
            Sector 404
          </span>
          {diskSide === "B" && (
            <span className="flex items-center gap-1 text-[#FFB000]">
              <span className="inline-block w-2.5 h-2.5 bg-[#FFB000]" />
              Tap #12, #27, #44 to salvage
            </span>
          )}
        </div>

        {allSalvaged && (
          <div
            role="status"
            aria-live="assertive"
            aria-atomic="true"
            className="relative retro-pop-in sector-recovered-glow border border-[#39FF88] bg-[#050807] p-2.5 text-xs text-[#39FF88] overflow-visible"
          >
            <span className="pixel-spark-a pointer-events-none absolute top-1 left-6 w-1.5 h-1.5 bg-[#39FF88]" aria-hidden="true" />
            <span className="pixel-spark-b pointer-events-none absolute top-1 right-6 w-1.5 h-1.5 bg-[#FFB000]" aria-hidden="true" />
            <span className="pixel-spark-c pointer-events-none absolute bottom-1 left-12 w-1.5 h-1.5 bg-[#00E5FF]" aria-hidden="true" />
            <span className="pixel-spark-d pointer-events-none absolute bottom-1 right-12 w-1.5 h-1.5 bg-[#39FF88]" aria-hidden="true" />
            SALVAGE COMPLETE —{" "}
            <span className="font-bold">RECOVERY_1998.TXT</span>{" "}
            unlocked in the directory.
          </div>
        )}
      </section>
    </>
  );
}
