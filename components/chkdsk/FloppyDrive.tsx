"use client";

import { ReactNode } from "react";

interface FloppyDriveProps {
  diskSide: "A" | "B";
  floppyAnim: "idle" | "inserting" | "ejecting";
  isScanning: boolean;
  scanPercent: number;
  driveStatus: string;
  onFlipDisk: () => void;
  children?: ReactNode;
}

export function FloppyDrive({
  diskSide,
  floppyAnim,
  isScanning,
  scanPercent,
  driveStatus,
  onFlipDisk,
  children,
}: FloppyDriveProps) {
  return (
    <section aria-labelledby="drive-heading" className="crt-panel p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-[#666258] pb-2 text-xs">
        <h2
          id="drive-heading"
          className="uppercase tracking-wider text-[#b8ab8e] font-bold"
        >
          3.5&quot; FLOPPY DRIVE BAY
        </h2>
        <span
          className={`font-bold ${
            isScanning
              ? "text-[#ffcf7b]"
              : diskSide === "B"
              ? "text-[#9dff7a]"
              : floppyAnim !== "idle"
              ? "text-[#ffcf7b]"
              : "text-[#b8ab8e]"
          }`}
        >
          {driveStatus}
        </span>
      </div>

      {/* Drive chassis + animated floppy disk */}
      <div className="relative border-2 border-[#666258] bg-[#0f0f0c] overflow-hidden" style={{ height: "88px" }}>
        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-3 py-1.5 bg-[#1a1a16] border-t border-[#666258] text-[10px] text-[#b8ab8e] z-10">
          <span>[ 3.5&quot; DS/HD 1.44MB ]</span>
          <span
            className={`inline-block w-3 h-2 ${
              isScanning
                ? "bg-[#ffcf7b]"
                : diskSide === "B"
                ? "bg-[#9dff7a]"
                : "bg-[#666258]"
            }`}
            aria-hidden="true"
          />
        </div>
        <div className="absolute bottom-7 left-3 right-3 h-2 border border-[#444438] bg-[#0a0a08]" />
        <div
          aria-hidden="true"
          className={`absolute left-3 right-3 top-1 bottom-9 flex flex-col border border-[#888070] ${
            diskSide === "B" ? "bg-[#2a2820]" : "bg-[#1e1e18]"
          } ${
            floppyAnim === "inserting"
              ? "floppy-inserting"
              : floppyAnim === "ejecting"
              ? "floppy-ejecting"
              : ""
          }`}
        >
          <div
            className={`flex-1 m-1 flex items-center justify-center text-[9px] font-bold tracking-widest border ${
              diskSide === "B"
                ? "border-[#9dff7a] text-[#9dff7a]"
                : "border-[#666258] text-[#b8ab8e]"
            }`}
          >
            SIDE-{diskSide} · {diskSide === "B" ? "BACKUP" : "PRIMARY"}
          </div>
          <div className="h-3 mx-1 mb-1 bg-[#444438] border border-[#555548] flex items-center px-1">
            <div className="w-4 h-1 bg-[#666258]" />
          </div>
        </div>
      </div>

      {(diskSide === "B" || floppyAnim === "inserting") && (
        <div
          aria-live="polite"
          className="border border-[#666258] bg-[#0f0f0c] px-2.5 py-2 text-[10px] flex flex-col gap-1.5"
        >
          <div className="flex items-center justify-between text-[#9dff7a] font-bold">
            <span>DETECTED: 3.5&quot; VOLUME SIDE-B (1.44MB)</span>
            <span>{scanPercent}%</span>
          </div>
          <div className="h-2 w-full bg-[#1a1a16] border border-[#666258] overflow-hidden">
            <div
              className="h-full bg-[#9dff7a] transition-all duration-150"
              style={{ width: `${scanPercent}%` }}
            />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onFlipDisk}
        disabled={floppyAnim !== "idle" || isScanning}
        aria-label={
          diskSide === "A"
            ? "Insert Disk Side-B"
            : "Eject and reset to Disk Side-A"
        }
        className={`w-full py-3 px-4 font-bold text-sm border-2 cursor-pointer transition-colors min-h-[44px] disabled:opacity-50 disabled:cursor-not-allowed ${
          diskSide === "A"
            ? "bg-[#ffcf7b] text-[#1a1a16] border-[#ffcf7b] hover:bg-[#9dff7a] hover:border-[#9dff7a]"
            : "bg-[#1a1a16] text-[#ffcf7b] border-[#ffcf7b] hover:bg-[#2c2b22]"
        }`}
      >
        {diskSide === "A"
          ? "[F2] INSERT DISK SIDE-B"
          : "[F2] EJECT & RESET TO SIDE-A"}
      </button>

      {children}
    </section>
  );
}
