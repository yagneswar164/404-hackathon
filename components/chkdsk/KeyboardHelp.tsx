"use client";

import Link from "next/link";
import { useRef } from "react";
import { useModalFocus } from "./useModalFocus";

interface KeyboardHelpProps {
  onClose: () => void;
}

export function KeyboardHelp({ onClose }: KeyboardHelpProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useModalFocus(dialogRef, closeBtnRef);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="CHKDSK help and shortcuts"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a1a16]/90 p-4"
    >
      <div className="crt-panel max-w-lg w-full p-5 flex flex-col gap-3 text-xs">
        <div className="flex items-center justify-between border-b border-[#666258] pb-2">
          <h2 className="font-bold text-[#9dff7a] uppercase tracking-widest">
            CHKDSK // SIDE-B — OPERATOR HELP
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close help"
            className="text-[#b8ab8e] hover:text-[#ffcf7b] border border-[#666258] px-2 py-1 cursor-pointer min-h-[36px]"
          >
            [Esc] CLOSE
          </button>
        </div>
        <div className="space-y-1.5 text-[#ffcf7b]">
          <p><span className="text-[#9dff7a] font-bold">[F2] / [D]</span> — Insert or eject Disk Side-B</p>
          <p><span className="text-[#9dff7a] font-bold">[F1]</span> — Toggle this Help reference</p>
          <p><span className="text-[#9dff7a] font-bold">[↑] / [↓]</span> — Navigate surviving directory</p>
          <p><span className="text-[#9dff7a] font-bold">[Enter]</span> — Open selected route or preview file</p>
          <p><span className="text-[#9dff7a] font-bold">[Esc]</span> — Close overlay or go back</p>
          <p><span className="text-[#9dff7a] font-bold">[H]</span> — Return to Root (/)</p>
          <p><span className="text-[#9dff7a] font-bold">[M]</span> — Mute / unmute retro audio</p>
        </div>
        <div className="border-t border-[#666258] pt-2 text-[#b8ab8e]">
          Terminal commands: HELP, DIR, LS, SCAN, RECOVER, STATUS, ABOUT, HOME, CLEAR, WHOAMI, SYSOP, TRANSMIT
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <Link
            href="/"
            className="px-3 py-1.5 bg-[#ffcf7b] text-[#1a1a16] font-bold hover:bg-[#9dff7a] min-h-[36px] inline-flex items-center"
          >
            Return to Root (/)
          </Link>
        </div>
      </div>
    </div>
  );
}
