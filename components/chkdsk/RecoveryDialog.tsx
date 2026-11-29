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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a1a16]/92 p-4"
    >
      <div className="crt-panel max-w-md w-full p-6 flex flex-col gap-4 border-2 border-[#9dff7a]">
        <div className="text-center flex flex-col gap-2">
          <h2 className="text-[#9dff7a] text-2xl font-bold tracking-widest">
            ✓ RECOVERY COMPLETE
          </h2>
          <div className="text-[#ffcf7b] text-xs font-mono leading-relaxed border-t border-[#666258] pt-3">
            <pre className="whitespace-pre-wrap">{`ALL 3 ORPHANED SECTORS REASSEMBLED.
VOLUME SIDE-B INTEGRITY: VERIFIED.
RECOVERY_1998.TXT ... UNLOCKED
SYSOP.LOG ............. DECRYPTED
SIGNAL #002 ........... DETECTED

The disk was never lost. It was hidden.
If you found this, the amber CRT still boots.
Welcome home, traveler.`}</pre>
          </div>
          <div className="text-[#b8ab8e] text-[10px]">
            — CHKDSK // SIDE-B v2.4 (1998)
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <button
            ref={continueBtnRef}
            type="button"
            onClick={onClose}
            className="w-full py-2.5 bg-[#9dff7a] text-[#1a1a16] font-bold text-sm hover:bg-[#ffcf7b] transition-colors cursor-pointer min-h-[44px]"
          >
            [Enter] CONTINUE TO RECOVERED FILES
          </button>
          <button
            type="button"
            onClick={onOpenTransmission}
            className="w-full py-2.5 border-2 border-[#ffcf7b] bg-[#1a1a16] text-[#ffcf7b] font-bold text-xs hover:bg-[#ffcf7b] hover:text-[#1a1a16] transition-colors cursor-pointer min-h-[44px]"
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a1a16]/90 p-4"
    >
      <div className="crt-panel max-w-lg w-full p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[#666258] pb-2">
          <h2 className="text-xs font-bold text-[#ff8a5b] uppercase tracking-widest">
            ⚠ CLASSIFIED — SYSOP PRIVATE LOG
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close SYSOP log"
            className="text-xs text-[#b8ab8e] hover:text-[#ffcf7b] border border-[#666258] px-2 py-1 cursor-pointer min-h-[36px]"
          >
            [Esc] CLOSE
          </button>
        </div>
        {SYSOP_MESSAGE.map((line, i) => (
          <pre
            key={i}
            className="font-mono text-xs text-[#ffcf7b] whitespace-pre-wrap leading-relaxed"
          >
            {line || " "}
          </pre>
        ))}
      </div>
    </div>
  );
}
