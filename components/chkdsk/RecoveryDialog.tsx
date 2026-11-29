"use client";

import { useRef } from "react";
import { SYSOP_MESSAGE } from "@/lib/diskData";
import { useModalFocus } from "./useModalFocus";

interface CompletionDialogProps {
  onClose: () => void;
  onOpenTransmission: () => void;
}

export function CompletionDialog({
  onClose,
  onOpenTransmission,
}: CompletionDialogProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const continueBtnRef = useRef<HTMLButtonElement | null>(null);

  useModalFocus(dialogRef, continueBtnRef);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-label="Recovery complete"
      aria-modal="true"
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-[#050807]/95 p-4"
    >
      <div
        className="crt-screen-flash pointer-events-none fixed inset-0 bg-[#39FF88]/30"
        aria-hidden="true"
      />
      <div className="modal-panel-enter crt-panel max-w-md w-full p-6 flex flex-col gap-4 border-2 border-[#39FF88] sector-recovered-glow">
        <div className="text-center flex flex-col gap-2">
          <h2 className="crt-glow-green text-[#39FF88] text-2xl font-bold tracking-widest">
            ✓ RECOVERY COMPLETE
          </h2>
          <div className="text-[#FFB000] text-xs font-mono leading-relaxed border-t border-[#244031] pt-3">
            <pre className="whitespace-pre-wrap">{`ALL 3 ORPHANED SECTORS REASSEMBLED.
VOLUME SIDE-B INTEGRITY: VERIFIED.
RECOVERY_1998.TXT ... UNLOCKED
SYSOP.LOG ............. DECRYPTED
SIGNAL #002 ........... DETECTED

The disk was never lost. It was hidden.
If you found this, the amber CRT still boots.
Welcome home, traveler.`}</pre>
          </div>
          <div className="text-[#82948A] text-[10px]">
            — CHKDSK // SIDE-B v2.4 (1998)
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <button
            ref={continueBtnRef}
            type="button"
            onClick={onClose}
            className="retro-btn w-full py-2.5 bg-[#39FF88] text-[#050807] font-bold text-sm hover:bg-[#FFB000] cursor-pointer min-h-[44px]"
          >
            [Enter] CONTINUE TO RECOVERED FILES
          </button>
          <button
            type="button"
            onClick={onOpenTransmission}
            className="retro-btn w-full py-2.5 border-2 border-[#00E5FF] bg-[#050807] text-[#00E5FF] font-bold text-xs hover:bg-[#00E5FF] hover:text-[#050807] cursor-pointer min-h-[44px]"
          >
            OPEN FORGOTTEN TRANSMISSION — 1998
          </button>
        </div>
      </div>
    </div>
  );
}

interface SysopDialogProps {
  onClose: () => void;
}

export function SysopDialog({ onClose }: SysopDialogProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useModalFocus(dialogRef, closeBtnRef);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="SYSOP private log"
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-[#050807]/95 p-4"
    >
      <div className="modal-panel-enter crt-panel max-w-lg w-full p-5 flex flex-col gap-3 border-2 border-[#FFB000]">
        <div className="flex items-center justify-between border-b border-[#244031] pb-2">
          <h2 className="text-xs font-bold text-[#FFB000] uppercase tracking-widest crt-glow">
            ⚠ CLASSIFIED — SYSOP PRIVATE LOG
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close SYSOP log"
            className="retro-btn text-xs text-[#82948A] hover:text-[#FFB000] border border-[#244031] px-2 py-1 cursor-pointer min-h-[36px]"
          >
            [Esc] CLOSE
          </button>
        </div>
        {SYSOP_MESSAGE.map((line, i) => (
          <pre
            key={i}
            className="font-mono text-xs text-[#FFB000] whitespace-pre-wrap leading-relaxed"
          >
            {line || " "}
          </pre>
        ))}
      </div>
    </div>
  );
}
