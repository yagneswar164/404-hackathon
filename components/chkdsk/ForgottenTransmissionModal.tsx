"use client";

import { useEffect, useRef, useState } from "react";
import { soundEngine } from "@/lib/sound";
import { useModalFocus } from "./useModalFocus";

interface ForgottenTransmissionModalProps {
  onClose: () => void;
}

const FRAMES = [
  {
    id: 0,
    tag: "SYNC",
    label: "FRAME A // CARRIER SYNC",
    hex: "0x1998 -> 28.8k BAUD LOCK",
    detail: "Align phase-locked loop on Side-B Track 07.",
  },
  {
    id: 1,
    tag: "CRC",
    label: "FRAME B // PARITY CHECK",
    hex: "CRC-16 == 0x4B52 [VALID]",
    detail: "Verify checksum against SYSOP-01 key fragment.",
  },
  {
    id: 2,
    tag: "XOR",
    label: "FRAME C // PAYLOAD DECODE",
    hex: "XOR MASK -> UTF-ASCII",
    detail: "Reconstruct final operator transmission.",
  },
] as const;

const WAVE_BARS = [40, 75, 55, 95, 65, 100, 50, 85, 70, 90, 60, 45];
const SCRAMBLE_GLYPHS = "▓▒░#%@&*";

const SYSOP_TEXT = `~~ SIGNAL WAVEFORM: [|||::||||::|||] 100% ~~

"To whoever booted Side-B after power-down:

Every 404 is just a hallway whose signpost fell off.
We wrote this backup disk at 03:47 AM so no visitor
would ever be stranded in a dead sector.

If the phosphor still glows and you salvaged all
three blocks, the archive survived the turn of
the century. Take what you need, and return to
the root directory whenever you're ready."

— SYSOP-01 // NOVEMBER 29, 1998`;

export function ForgottenTransmissionModal({
  onClose,
}: ForgottenTransmissionModalProps) {
  const [lockedFrames, setLockedFrames] = useState<number[]>([]);
  const [modemLines, setModemLines] = useState<number>(1);
  const [revealedChars, setRevealedChars] = useState<number>(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useModalFocus(dialogRef, closeBtnRef);

  const allDecoded = lockedFrames.length === FRAMES.length;

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const id = setTimeout(() => setModemLines(3), 0);
      return () => clearTimeout(id);
    }
    const t1 = setTimeout(() => setModemLines(2), 160);
    const t2 = setTimeout(() => setModemLines(3), 340);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    if (!allDecoded) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const id = setTimeout(() => setRevealedChars(SYSOP_TEXT.length), 0);
      return () => clearTimeout(id);
    }
    const interval = setInterval(() => {
      setRevealedChars((prev) => {
        if (prev >= SYSOP_TEXT.length) {
          clearInterval(interval);
          return prev;
        }
        return Math.min(SYSOP_TEXT.length, prev + 8);
      });
    }, 16);
    return () => clearInterval(interval);
  }, [allDecoded]);

  const handleLockFrame = (frameId: number) => {
    if (lockedFrames.includes(frameId)) return;
    const next = [...lockedFrames, frameId];
    setLockedFrames(next);
    if (next.length === FRAMES.length) {
      setRevealedChars(0);
      soundEngine.play("achievement");
    } else {
      soundEngine.play("salvage");
    }
  };

  const handleReplay = () => {
    setLockedFrames([]);
    setRevealedChars(0);
    soundEngine.play("click");
  };

  const scrambleTail =
    revealedChars < SYSOP_TEXT.length
      ? Array.from({ length: 4 }, (_, idx) =>
          SCRAMBLE_GLYPHS[(revealedChars + idx) % SCRAMBLE_GLYPHS.length]
        ).join("")
      : "";

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="The Forgotten Transmission 1998"
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-[#050807]/95 p-4 overflow-y-auto"
    >
      <div className="modal-panel-enter crt-panel max-w-xl w-full p-5 flex flex-col gap-3.5 border-2 border-[#00E5FF] my-auto">
        <div className="flex items-center justify-between border-b border-[#244031] pb-2 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`inline-block w-2.5 h-2.5 shrink-0 ${
                allDecoded ? "bg-[#39FF88]" : "bg-[#00E5FF] sector-pulse"
              }`}
              aria-hidden="true"
            />
            <h2 className="crt-glow-cyan text-xs sm:text-sm font-bold text-[#00E5FF] uppercase tracking-widest truncate">
              THE FORGOTTEN TRANSMISSION — 1998
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close Forgotten Transmission"
            className="retro-btn text-xs text-[#82948A] hover:text-[#00E5FF] border border-[#244031] px-2.5 py-1 cursor-pointer min-h-[36px] shrink-0"
          >
            [Esc] DISMISS
          </button>
        </div>

        {/* Cyan + Green Signal Waveform, Frequency & Carrier Detection */}
        <div className="border border-[#00E5FF]/50 bg-[#050807] p-3 text-[11px] font-mono space-y-1.5">
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#09150f]">
            <div className="flex flex-col">
              <span className="text-[#00E5FF] font-bold">
                {allDecoded
                  ? "CARRIER LOCKED // 28.8K VERIFIED"
                  : "MODEM SYNC // CARRIER DETECTED"}
              </span>
              <span className="text-[9px] text-[#82948A]">
                FREQ: 28.8 kHz · CH-07 · {allDecoded ? "SNR: 42dB" : "INTERFERENCE: MODERATE"}
              </span>
            </div>
            <div className="flex items-end gap-0.5 h-5 shrink-0" aria-hidden="true">
              {WAVE_BARS.map((height, bar) => (
                <span
                  key={bar}
                  style={{
                    height: `${height}%`,
                    animationDelay: `${bar * 75}ms`,
                  }}
                  className={`w-1 ${
                    allDecoded
                      ? "bg-[#39FF88]"
                      : bar % 2 === 0
                      ? "bg-[#00E5FF] signal-bar"
                      : "bg-[#39FF88] signal-bar"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="text-[#82948A]">
            [1998-11-29 03:47:12 IST] MODEM_COM2: CARRIER DETECTED (28800 BPS)
          </div>
          {modemLines >= 2 && (
            <div className="term-line-enter text-[#82948A]">
              [1998-11-29 03:47:14 IST] SOURCE: LAB 04-C // VOLUME SIDE-B TRACK 07
            </div>
          )}
          {modemLines >= 3 && (
            <div
              className={`term-line-enter font-bold ${
                allDecoded ? "text-[#39FF88]" : "text-[#FFB000]"
              }`}
            >
              [1998-11-29 03:47:15 IST]{" "}
              {allDecoded
                ? "STATUS: 3/3 FRAMES DECODED — MESSAGE CLEAR"
                : `⚠ WARNING: ${lockedFrames.length}/3 FRAMES LOCKED — RECONSTRUCTION REQUIRED`}
            </div>
          )}
        </div>

        {/* 3-Step Interactive Reconstruction */}
        {!allDecoded ? (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-[#FFB000]">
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
                    className={`retro-btn w-full text-left p-3 border text-xs min-h-[48px] flex flex-wrap items-center justify-between gap-2 ${
                      isLocked
                        ? "retro-pop-in sector-recovered-glow border-[#39FF88] bg-[#39FF88]/15 text-[#39FF88] cursor-default"
                        : "border-[#00E5FF] bg-[#050807] text-[#FFB000] hover:bg-[#09150f] cursor-pointer"
                    }`}
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold flex items-center gap-1.5">
                        <span
                          className={`px-1 py-0.5 text-[9px] border ${
                            isLocked
                              ? "border-[#39FF88] text-[#39FF88]"
                              : "border-[#00E5FF] text-[#00E5FF]"
                          }`}
                        >
                          {frame.tag}
                        </span>
                        <span>
                          {isLocked ? "✓ " : "▶ "}
                          {frame.label}
                        </span>
                      </span>
                      <span className="text-[10px] text-[#82948A]">
                        {frame.detail}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold shrink-0 ${
                        isLocked ? "text-[#39FF88]" : "text-[#00E5FF]"
                      }`}
                    >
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
            className="retro-pop-in sector-recovered-glow border-2 border-[#39FF88] bg-[#050807] p-4 flex flex-col gap-3"
          >
            <div className="text-center border-b border-[#244031] pb-2">
              <div className="text-[#00E5FF] font-bold text-sm tracking-widest crt-glow-cyan">
                ◈ TRANSMISSION #002 // RECONSTRUCTED ◈
              </div>
              <div className="text-[11px] text-[#39FF88] mt-1 font-bold tracking-wider crt-glow-green">
                K. RAO // SYSOP-01 · LAB 04-C ARCHIVE TERMINAL
              </div>
            </div>
            <pre className="font-mono text-xs text-[#FFB000] whitespace-pre-wrap leading-relaxed">
              {SYSOP_TEXT.slice(0, revealedChars)}
              {scrambleTail && (
                <span className="text-[#00E5FF]">{scrambleTail}</span>
              )}
              {revealedChars < SYSOP_TEXT.length && (
                <span
                  className="crt-cursor inline-block ml-0.5 text-[#39FF88]"
                  aria-hidden="true"
                >
                  █
                </span>
              )}
            </pre>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {allDecoded ? (
            <button
              type="button"
              onClick={handleReplay}
              className="retro-btn px-3 py-2 border border-[#00E5FF] text-[#00E5FF] text-xs font-bold hover:bg-[#00E5FF] hover:text-[#050807] cursor-pointer min-h-[40px]"
            >
              REPLAY RECONSTRUCTION
            </button>
          ) : (
            <span className="text-[10px] text-[#FFB000] font-bold">
              FRAMES LOCKED: {lockedFrames.length} / {FRAMES.length}
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            className="retro-btn px-4 py-2 bg-[#39FF88] text-[#050807] font-bold text-xs hover:bg-[#00E5FF] cursor-pointer min-h-[40px]"
          >
            RETURN TO WORKSTATION
          </button>
        </div>
      </div>
    </div>
  );
}
