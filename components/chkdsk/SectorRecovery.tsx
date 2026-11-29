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
  return (
    <>
      {/* 6-Sector Damage Map */}
      <div className="border border-[#666258] bg-[#0f0f0c] p-2.5 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
          <span className="text-[10px] uppercase tracking-wider text-[#b8ab8e] font-bold">
            DAMAGE SECTOR REPORT
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-[#b8ab8e]">
              HEALTHY · CORRUPTED · RECOVERED
            </span>
            {salvaged.length > 0 && (
              <button
                type="button"
                onClick={onResetSectors}
                className="text-[9px] font-bold text-[#ffcf7b] border border-[#666258] px-1.5 py-0.5 hover:border-[#ffcf7b] cursor-pointer"
              >
                RESET SECTORS
              </button>
            )}
          </div>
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
                ? "bg-[#9dff7a]/20 border-[#9dff7a] text-[#9dff7a]"
                : isRecovering
                ? "bg-[#ffcf7b]/25 border-[#ffcf7b] text-[#ffcf7b]"
                : ds.kind === "recoverable" && diskSide === "B"
                ? "bg-[#ffcf7b]/15 border-[#ffcf7b] text-[#ffcf7b]"
                : "bg-[#ff8a5b]/10 border-[#ff8a5b] text-[#ff8a5b]";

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
                className={`flex flex-col items-center justify-center p-1.5 border text-center cursor-pointer transition-opacity hover:opacity-85 min-h-[48px] ${
                  isAvailable ? "sector-pulse" : ""
                } ${bgColor}`}
              >
                <span className="text-[9px] font-bold leading-tight">
                  {isRecovered ? "✓ " : ""}
                  {ds.label}
                </span>
                <span className="text-[8px] opacity-70">{ds.addr}</span>
                <span className="text-[8px] mt-0.5 font-bold">{stateTag}</span>
              </button>
            );
          })}
        </div>
        {sectorNote && (
          <div
            aria-live="polite"
            className="border border-[#666258] bg-[#1a1a16] px-2 py-1.5 text-[10px] text-[#ffcf7b]"
          >
            {sectorNote}
          </div>
        )}
      </div>

      {/* 8x8 Sector Platter Map */}
      <section aria-labelledby="sector-heading" className="crt-panel p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[#666258] pb-2 text-xs">
          <h2
            id="sector-heading"
            className="uppercase tracking-wider text-[#b8ab8e] font-bold"
          >
            PLATTER SECTOR MAP (64 BLOCKS)
          </h2>
          {diskSide === "B" && (
            <span className="text-[#9dff7a] font-bold">
              SALVAGED: {salvaged.length}/{SALVAGE_SECTORS.length}
            </span>
          )}
        </div>

        <div
          className="grid grid-cols-8 gap-1"
          role="group"
          aria-label="Disk sector map"
        >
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
                  className={`aspect-square min-h-[28px] text-[9px] font-bold border flex items-center justify-center cursor-pointer transition-colors ${
                    isSalvagedDone
                      ? "bg-[#9dff7a] text-[#1a1a16] border-[#9dff7a]"
                      : "bg-[#ffcf7b] text-[#1a1a16] border-[#ffcf7b] sector-pulse hover:bg-[#9dff7a]"
                  }`}
                >
                  {isSalvagedDone ? "✓" : `#${i}`}
                </button>
              );
            }

            let cellClass = "bg-[#1a1a16] border-[#666258] text-[#b8ab8e]";
            let label = "";

            if (isBadOnA) {
              cellClass = "bg-[#ff8a5b] text-[#1a1a16] border-[#ff8a5b] font-bold";
              label = "404";
            } else if (isScanHead) {
              cellClass = "bg-[#9dff7a]/30 border-[#9dff7a] text-[#9dff7a]";
            } else if (i % 3 === 0 || i < 6) {
              cellClass = "bg-[#9dff7a]/15 border-[#9dff7a]/60 text-[#9dff7a]";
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

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#b8ab8e] pt-1">
          <span className="flex items-center gap-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#9dff7a]/40 border border-[#9dff7a]" />
            Healthy
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-2.5 h-2.5 bg-[#ff8a5b]" />
            Sector 404
          </span>
          {diskSide === "B" && (
            <span className="flex items-center gap-1 text-[#ffcf7b]">
              <span className="inline-block w-2.5 h-2.5 bg-[#ffcf7b]" />
              Tap #12, #27, #44 to salvage
            </span>
          )}
        </div>

        {allSalvaged && (
          <div
            role="status"
            aria-live="assertive"
            aria-atomic="true"
            className="border border-[#9dff7a] bg-[#1a1a16] p-2.5 text-xs text-[#9dff7a]"
          >
            SALVAGE COMPLETE —{" "}
            <span className="font-bold">RECOVERY_1998.TXT</span>{" "}
            unlocked in the directory.
          </div>
        )}
      </section>
    </>
  );
}
