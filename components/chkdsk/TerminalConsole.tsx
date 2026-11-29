"use client";

import { useEffect, useRef } from "react";

interface TerminalConsoleProps {
  termLog: string[];
  termInput: string;
  cmdHistory: string[];
  historyIdx: number;
  termInputRef: RefObject<HTMLInputElement | null>;
  onChangeInput: (val: string) => void;
  onChangeHistoryIdx: (idx: number) => void;
  onRunCommand: (rawCmd: string) => void;
}

import { RefObject } from "react";

export function TerminalConsole({
  termLog,
  termInput,
  cmdHistory,
  historyIdx,
  termInputRef,
  onChangeInput,
  onChangeHistoryIdx,
  onRunCommand,
}: TerminalConsoleProps) {
  const logContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = logContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    }
  }, [termLog.length]);

  return (
    <section
      aria-labelledby="terminal-heading"
      className="crt-panel p-4 flex flex-col gap-2.5"
    >
      <div className="flex items-center justify-between text-xs border-b border-[#244031] pb-2">
        <h2
          id="terminal-heading"
          className="uppercase tracking-wider text-[#82948A] font-bold"
        >
          RECOVERY COMMAND TERMINAL
        </h2>
        <span className="text-[#39FF88] font-bold">TYPE HELP</span>
      </div>
      <div
        ref={logContainerRef}
        aria-live="polite"
        className="border border-[#244031] bg-[#050807] p-2.5 max-h-40 overflow-y-auto text-xs font-mono space-y-1"
      >
        {termLog.map((line, i) => (
          <div
            key={i}
            className={`term-line-enter ${
              line.startsWith("A:\\>")
                ? "text-[#39FF88] font-bold"
                : line.startsWith("BAD COMMAND")
                ? "text-[#FF4545] term-error-glitch"
                : "text-[#FFB000]"
            }`}
          >
            {line}
          </div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onRunCommand(termInput);
        }}
        className="flex items-center gap-2"
      >
        <label
          htmlFor="chkdsk-cmd-input"
          className="text-xs font-bold text-[#39FF88] shrink-0 flex items-center gap-0.5"
        >
          <span>A:\&gt;</span>
          <span className="crt-cursor inline-block" aria-hidden="true">
            _
          </span>
        </label>
        <input
          id="chkdsk-cmd-input"
          ref={termInputRef}
          type="text"
          value={termInput}
          onChange={(e) => onChangeInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") {
              e.preventDefault();
              if (cmdHistory.length === 0) return;
              const nextIdx = Math.min(historyIdx + 1, cmdHistory.length - 1);
              onChangeHistoryIdx(nextIdx);
              onChangeInput(cmdHistory[nextIdx]);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              if (historyIdx <= 0) {
                onChangeHistoryIdx(-1);
                onChangeInput("");
              } else {
                const nextIdx = historyIdx - 1;
                onChangeHistoryIdx(nextIdx);
                onChangeInput(cmdHistory[nextIdx]);
              }
            }
          }}
          placeholder="HELP, DIR, SCAN, RECOVER, SYSOP, TRANSMIT..."
          aria-label="Recovery terminal command input"
          autoComplete="off"
          spellCheck={false}
          className="flex-1 min-w-0 bg-[#050807] border border-[#244031] px-2.5 py-2 text-xs text-[#FFB000] placeholder:text-[#82948A]/60 focus:border-[#39FF88] focus:outline-none min-h-[40px]"
        />
        <button
          type="submit"
          aria-label="Run recovery terminal command"
          className="retro-btn px-3 py-2 bg-[#39FF88] text-[#050807] font-bold text-xs hover:bg-[#FFB000] cursor-pointer min-h-[40px] shrink-0"
        >
          RUN
        </button>
      </form>
    </section>
  );
}
