"use client";

import { ReactNode } from "react";

interface FloppyDriveProps {
  diskSide: "A" | "B";
  floppyAnim: "idle" | "inserting" | "ejecting";
  isScanning: boolean;
  isRecovering?: boolean;
  scanPercent: number;
  driveStatus: string;
  onFlipDisk: () => void;
  children?: ReactNode;
}

export function FloppyDrive({
  diskSide,
  floppyAnim,
  isScanning,
  isRecovering = false,
  scanPercent,
  driveStatus,
  onFlipDisk,
  children,
}: FloppyDriveProps) {
  const driveActive = isScanning || isRecovering || floppyAnim !== "idle";
  const rwMode = isScanning ? "READ" : isRecovering ? "WRITE" : "IDLE";

  return (
    <section
      aria-labelledby="drive-heading"
      className={`crt-panel p-4 flex flex-col gap-3 ${
        isScanning || isRecovering ? "drive-vibrate" : ""
      }`}
    >
      <div className="flex items-center justify-between border-b border-[#244031] pb-2 text-xs">
        <h2
          id="drive-heading"
          className="uppercase tracking-wider text-[#82948A] font-bold"
        >
          3.5&quot; FLOPPY DRIVE BAY
        </h2>
        <span
          className={`font-bold ${
            isScanning
              ? "text-[#FFB000] crt-glow"
              : diskSide === "B"
              ? "text-[#39FF88] crt-glow-green"
              : floppyAnim !== "idle"
              ? "text-[#FFB000]"
              : "text-[#82948A]"
          }`}
        >
          {driveStatus}
        </span>
      </div>

      {/* Physical 3D Floppy Drive Chassis + Diskette */}
      <div
        className="relative border-2 border-[#244031] bg-[#050807] overflow-hidden shadow-inner"
        style={{ height: "104px" }}
      >
        {/* Bottom faceplate with LEDs & telemetry */}
        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-3 py-1.5 bg-[#09150f] border-t border-[#244031] text-[10px] text-[#82948A] z-10">
          <span className="flex items-center gap-2">
            <span className="text-[#39FF88] font-bold">[FD-0]</span>
            <span>3.5&quot; DS/HD 1.44MB</span>
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[9px] text-[#00E5FF]">R/W:{rwMode}</span>
            <span
              className={`inline-block w-2 h-2 rounded-full transition-colors ${
                driveActive
                  ? "bg-[#FFB000]"
                  : diskSide === "B"
                  ? "bg-[#39FF88]"
                  : "bg-[#244031]"
              }`}
              aria-hidden="true"
            />
            <span
              className={`inline-block w-3.5 h-2 ${
                driveActive
                  ? "bg-[#39FF88] drive-led-blink"
                  : diskSide === "B"
                  ? "bg-[#39FF88]"
                  : "bg-[#244031]"
              }`}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Mechanical drive slot lip */}
        <div
          className={`absolute bottom-7 left-3 right-3 h-2 border transition-colors ${
            driveActive
              ? "border-[#FFB000] bg-[#2a1d08]"
              : diskSide === "B"
              ? "border-[#39FF88]/70 bg-[#09150f]"
              : "border-[#1d3126] bg-[#030504]"
          }`}
        />

        {/* Physical 3D Diskette with chamfered corner, metallic shutter & floating 3D perspective */}
        <div
          aria-hidden="true"
          className={`absolute left-4 right-4 top-1.5 bottom-9 flex flex-col border-2 rounded-tr-lg ${
            diskSide === "B"
              ? "bg-gradient-to-b from-[#0f291c] to-[#07140d] border-[#39FF88]/85"
              : "bg-gradient-to-b from-[#131d17] to-[#080f0b] border-[#3b6950]"
          } ${
            floppyAnim === "inserting"
              ? "floppy-inserting"
              : floppyAnim === "ejecting"
              ? "floppy-ejecting"
              : "floppy-float-3d"
          }`}
        >
          {/* Write-protect notch + label */}
          <div
            className={`flex-1 m-1 flex items-center justify-between px-2.5 text-[9px] font-bold tracking-widest border ${
              diskSide === "B"
                ? "border-[#39FF88] text-[#39FF88] bg-[#050807]/60"
                : "border-[#244031] text-[#FFB000] bg-[#050807]/40"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <span
                className={`inline-block w-3.5 h-3.5 rounded-full border border-dashed ${
                  diskSide === "B" ? "border-[#39FF88]" : "border-[#FFB000]"
                } ${isScanning ? "floppy-spindle-spin" : ""}`}
              />
              <span>
                SIDE-{diskSide} · {diskSide === "B" ? "BACKUP" : "PRIMARY"}
              </span>
            </span>
            <span className="text-[8px] text-[#82948A]">
              {diskSide === "B" ? "TRACK 07" : "SECT 404"}
            </span>
          </div>

          {/* Brushed-metal sliding shutter */}
          <div className="h-3.5 mx-1 mb-1 bg-gradient-to-r from-[#2c3330] via-[#6e7b74] to-[#3c4641] border border-[#82948A]/60 flex items-center justify-between px-1.5">
            <div className="w-5 h-1.5 bg-[#050807] border border-[#3b6950]" />
            <div className="w-2 h-1.5 bg-[#050807]" />
          </div>
        </div>
      </div>

      {/* Hardware telemetry strip */}
      <div className="grid grid-cols-3 gap-1.5 text-[9px] text-[#82948A] border border-[#244031] bg-[#050807] px-2.5 py-1.5">
        <div>
          SIG: <span className="text-[#00E5FF] font-bold">94%</span>
        </div>
        <div className="text-center">
          RPM: <span className="text-[#39FF88] font-bold">{isScanning ? "300" : "0"}</span>
        </div>
        <div className="text-right">
          SYS: <span className="text-[#FFB000] font-bold">1998.11</span>
        </div>
      </div>

      {(diskSide === "B" || floppyAnim === "inserting") && (
        <div
          aria-live="polite"
          className="border border-[#39FF88]/60 bg-[#050807] px-2.5 py-2 text-[10px] flex flex-col gap-1.5"
        >
          <div className="flex items-center justify-between text-[#39FF88] font-bold">
            <span>DETECTED: 3.5&quot; VOLUME SIDE-B (1.44MB)</span>
            <span>{scanPercent}%</span>
          </div>
          <div className="h-2 w-full bg-[#09150f] border border-[#244031] overflow-hidden">
            <div
              className="h-full bg-[#39FF88] progress-shimmer transition-all duration-150"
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
        className={`retro-btn w-full py-3 px-4 font-bold text-sm border-2 cursor-pointer min-h-[44px] disabled:opacity-50 disabled:cursor-not-allowed ${
          diskSide === "A"
            ? "bg-[#39FF88] text-[#050807] border-[#39FF88] hover:bg-[#FFB000] hover:border-[#FFB000]"
            : "bg-[#050807] text-[#FFB000] border-[#FFB000] hover:bg-[#09150f]"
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
