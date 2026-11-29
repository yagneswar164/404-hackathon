"use client";

import { useRef, useState } from "react";
import { soundEngine } from "@/lib/sound";
import { useModalFocus } from "./useModalFocus";

interface ForgottenTransmissionModalProps {
  onClose: () => void;
}

const FRAMES = [
  {
    id: 0,
    label: "FRAME A // CARRIER SYNC",
    hex: "0x1998 -> 28.8k BAUD LOCK",
    detail: "Align phase-locked loop on Side-B Track 07.",
  },
  {
    id: 1,
    label: "FRAME B // PARITY CHECK",
    hex: "CRC-16 == 0x4B52 [VALID]",
    detail: "Verify checksum against SYSOP-01 key fragment.",
  },
  {
    id: 2,
    label: "FRAME C // PAYLOAD DECODE",
    hex: "XOR MASK -> UTF-ASCII",
    detail: "Reconstruct final operator transmission.",
  },
] as const;

export function ForgottenTransmissionModal({
  onClose,
}: ForgottenTransmissionModalProps) {
  const [lockedFrames, setLockedFrames] = useState<number[]>([]);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useModalFocus(dialogRef, closeBtnRef);

  const allDecoded = lockedFrames.length === FRAMES.length;

  const handleLockFrame = (frameId: number) => {
    if (lockedFrames.includes(frameId)) return;
    const next = [...lockedFrames, frameId];
    setLockedFrames(next);
    if (next.length === FRAMES.length) {
      soundEngine.play("achievement");
    } else {
      soundEngine.play("salvage");
    }
  };

  const handleReplay = () => {
    setLockedFrames([]);
    soundEngine.play("click");
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="The Forgotten Transmission 1998"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a1a16]/94 p-4 overflow-y-auto"
    >
      <div className="crt-panel max-w-xl w-full p-5 flex flex-col gap-3.5 border-2 border-[#ffcf7b] my-auto">
        <div className="flex items-center justify-between border-b border-[#666258] pb-2">
          <h2 className="text-xs sm:text-sm font-bold text-[#9dff7a] uppercase tracking-widest">
            THE FORGOTTEN TRANSMISSION — 1998
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close Forgotten Transmission"
            className="text-xs text-[#b8ab8e] hover:text-[#ffcf7b] border border-[#666258] px-2.5 py-1 cursor-pointer min-h-[36px]"
          >
            [Esc] DISMISS
          </button>
        </div>

        {/* Authentic 1998 system log */}
        <div className="border border-[#666258] bg-[#0f0f0c] p-3 text-[11px] font-mono text-[#b8ab8e] space-y-1">
          <div>[1998-11-29 03:47:12 IST] MODEM_COM2: CARRIER DETECTED (28800 BPS)</div>
          <div>[1998-11-29 03:47:14 IST] SOURCE: LAB 04-C // VOLUME SIDE-B TRACK 07</div>
          <div className="text-[#ffcf7b]">
            [1998-11-29 03:47:15 IST] STATUS: {allDecoded ? "3/3 FRAMES DECODED — MESSAGE CLEAR" : `${lockedFrames.length}/3 FRAMES LOCKED — RECONSTRUCTION REQUIRED`}
          </div>
        </div>

        {/* 3-Step Interactive Reconstruction */}
        {!allDecoded ? (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-[#ffcf7b]">
              Lock all 3 corrupted signal frames to reconstruct the hidden 1998 operator transmission:
            </p>
            <div className="grid grid-cols-1 gap-2">
              {FRAMES.map((frame) => {
                const isLocked = lockedFrames.includes(frame.id);
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => handleLockFrame(frame.id)}
                    disabled={isLocked}
                    aria-label={
                      isLocked
                        ? `${frame.label} locked`
                        : `Lock ${frame.label}`
                    }
                    className={`w-full text-left p-3 border text-xs transition-colors min-h-[48px] flex flex-wrap items-center justify-between gap-2 ${
                      isLocked
                        ? "border-[#9dff7a] bg-[#9dff7a]/15 text-[#9dff7a] cursor-default"
                        : "border-[#ffcf7b] bg-[#1a1a16] text-[#ffcf7b] hover:bg-[#2c2b22] cursor-pointer"
                    }`}
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold">
                        {isLocked ? "✓ " : "▶ "}
                        {frame.label}
                      </span>
                      <span className="text-[10px] text-[#b8ab8e]">
                        {frame.detail}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold shrink-0">
                      {isLocked ? "LOCKED" : frame.hex}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          /* Final Discovery Screen */
          <div
            role="status"
            aria-live="polite"
            className="border-2 border-[#9dff7a] bg-[#0f0f0c] p-4 flex flex-col gap-3"
          >
            <div className="text-center border-b border-[#666258] pb-2">
              <div className="text-[#9dff7a] font-bold text-sm tracking-widest">
                ◈ TRANSMISSION #002 // RECONSTRUCTED ◈
              </div>
              <div className="text-[10px] text-[#b8ab8e] mt-0.5">
                ORIGIN: K. RAO (SYSOP-01) · LAB 04-C ARCHIVE TERMINAL
              </div>
            </div>
            <pre className="font-mono text-xs text-[#ffcf7b] whitespace-pre-wrap leading-relaxed">{`~~ SIGNAL WAVEFORM: [|||::||||::|||] 100% ~~

"To whoever booted Side-B after power-down:

Every 404 is just a hallway whose signpost fell off.
We wrote this backup disk at 03:47 AM so no visitor
would ever be stranded in a dead sector.

If the phosphor still glows and you salvaged all
three blocks, the archive survived the turn of
the century. Take what you need, and return to
the root directory whenever you're ready."

— SYSOP-01 // NOVEMBER 29, 1998`}</pre>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {allDecoded ? (
            <button
              type="button"
              onClick={handleReplay}
              className="px-3 py-2 border border-[#ffcf7b] text-[#ffcf7b] text-xs font-bold hover:bg-[#ffcf7b] hover:text-[#1a1a16] cursor-pointer min-h-[40px]"
            >
              REPLAY RECONSTRUCTION
            </button>
          ) : (
            <span className="text-[10px] text-[#b8ab8e]">
              FRAMES LOCKED: {lockedFrames.length} / {FRAMES.length}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#ffcf7b] text-[#1a1a16] font-bold text-xs hover:bg-[#9dff7a] cursor-pointer min-h-[40px]"
          >
            RETURN TO WORKSTATION
          </button>
        </div>
      </div>
    </div>
  );
}
