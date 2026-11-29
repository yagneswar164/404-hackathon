"use client";

import { RefObject } from "react";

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
  return (
    <section
      aria-labelledby="terminal-heading"
      className="crt-panel p-4 flex flex-col gap-2.5"
    >
      <div className="flex items-center justify-between text-xs border-b border-[#666258] pb-2">
        <h2
          id="terminal-heading"
          className="uppercase tracking-wider text-[#b8ab8e] font-bold"
        >
          RECOVERY COMMAND TERMINAL
        </h2>
        <span className="text-[#9dff7a]">TYPE HELP</span>
      </div>
      <div
        aria-live="polite"
        className="border border-[#666258] bg-[#0f0f0c] p-2.5 max-h-40 overflow-y-auto text-xs font-mono space-y-1"
      >
        {termLog.map((line, i) => (
          <div
            key={i}
            className={
              line.startsWith("A:\\>")
                ? "text-[#9dff7a] font-bold"
                : line.startsWith("BAD COMMAND")
                ? "text-[#ff8a5b]"
                : "text-[#ffcf7b]"
            }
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
          className="text-xs font-bold text-[#9dff7a] shrink-0"
        >
          A:\&gt;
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
          className="flex-1 min-w-0 bg-[#0f0f0c] border border-[#666258] px-2.5 py-2 text-xs text-[#ffcf7b] placeholder:text-[#666258] focus:border-[#ffcf7b] focus:outline-none min-h-[40px]"
        />
        <button
          type="submit"
          aria-label="Run recovery terminal command"
          className="px-3 py-2 bg-[#ffcf7b] text-[#1a1a16] font-bold text-xs hover:bg-[#9dff7a] cursor-pointer min-h-[40px] shrink-0"
        >
          RUN
        </button>
      </form>
    </section>
  );
}
