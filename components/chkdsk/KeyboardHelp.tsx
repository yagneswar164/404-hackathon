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
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-[#050807]/95 p-4"
    >
      <div className="modal-panel-enter crt-panel max-w-lg w-full p-5 flex flex-col gap-3 text-xs border-2 border-[#39FF88]">
        <div className="flex items-center justify-between border-b border-[#244031] pb-2">
          <h2 className="font-bold text-[#39FF88] uppercase tracking-widest crt-glow-green">
            CHKDSK // SIDE-B — OPERATOR HELP
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close help"
            className="retro-btn text-[#82948A] hover:text-[#39FF88] border border-[#244031] px-2 py-1 cursor-pointer min-h-[36px]"
          >
            [Esc] CLOSE
          </button>
        </div>
        <div className="space-y-1.5 text-[#FFB000]">
          <p><span className="text-[#39FF88] font-bold">[F2] / [D]</span> — Insert or eject Disk Side-B</p>
          <p><span className="text-[#39FF88] font-bold">[F1]</span> — Toggle this Help reference</p>
          <p><span className="text-[#39FF88] font-bold">[↑] / [↓]</span> — Navigate surviving directory</p>
          <p><span className="text-[#39FF88] font-bold">[Enter]</span> — Open selected route or preview file</p>
          <p><span className="text-[#39FF88] font-bold">[Esc]</span> — Close overlay or go back</p>
          <p><span className="text-[#39FF88] font-bold">[H]</span> — Return to Root (/)</p>
          <p><span className="text-[#39FF88] font-bold">[M]</span> — Mute / unmute retro audio</p>
        </div>
        <div className="border-t border-[#244031] pt-2 text-[#82948A]">
          Terminal commands: HELP, DIR, LS, SCAN, RECOVER, STATUS, ABOUT, HOME, CLEAR, WHOAMI, SYSOP, TRANSMIT
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <Link
            href="/"
            className="retro-btn px-3 py-1.5 bg-[#39FF88] text-[#050807] font-bold hover:bg-[#FFB000] min-h-[36px] inline-flex items-center"
          >
            Return to Root (/)
          </Link>
        </div>
      </div>
    </div>
  );
}
