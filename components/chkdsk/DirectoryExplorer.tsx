"use client";

import Link from "next/link";
import { DiskEntry } from "@/lib/diskData";

interface DirectoryExplorerProps {
  diskSide: "A" | "B";
  visibleEntries: DiskEntry[];
  selectedIndex: number;
  activePreview: DiskEntry | undefined;
  sysopUnlocked: boolean;
  allSalvaged: boolean;
  onSelectIndex: (idx: number) => void;
  onOpenEntry: (entry: DiskEntry) => void;
  onOpenSysop: () => void;
  onOpenTransmission: () => void;
}

export function DirectoryExplorer({
  diskSide,
  visibleEntries,
  selectedIndex,
  activePreview,
  sysopUnlocked,
  allSalvaged,
  onSelectIndex,
  onOpenEntry,
  onOpenSysop,
  onOpenTransmission,
}: DirectoryExplorerProps) {
  return (
    <section aria-labelledby="dir-heading" className="crt-panel p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between text-xs border-b border-[#244031] pb-2">
        <h2
          id="dir-heading"
          className="uppercase tracking-wider text-[#82948A] font-bold"
        >
          SURVIVING DIRECTORY ({diskSide === "A" ? "A:\\" : "B:\\"})
        </h2>
        <span className="text-[#82948A]">{visibleEntries.length} ENTRIES</span>
      </div>

      <ul
        role="listbox"
        aria-label="Surviving disk directory"
        className="border border-[#244031] bg-[#050807] divide-y divide-[#09150f] text-xs sm:text-sm"
      >
        {visibleEntries.map((entry, idx) => {
          const isSelected = idx === selectedIndex;
          const statusColor =
            entry.status === "OK" || entry.status === "RECOVERED"
              ? "text-[#39FF88]"
              : "text-[#FFB000]";
          const rowContent = (
            <div className="flex items-center justify-between gap-2 w-full">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-3 shrink-0 font-bold" aria-hidden="true">
                  {isSelected ? "█" : " "}
                </span>
                <span className="shrink-0 opacity-80">[{entry.ext}]</span>
                <span className="font-bold truncate">{entry.name}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0 text-xs">
                <span className="hidden sm:inline opacity-80">{entry.sizeLabel}</span>
                <span className={isSelected ? "font-bold" : statusColor}>
                  {entry.status}
                </span>
              </div>
            </div>
          );
          return (
            <li
              key={entry.id}
              role="option"
              aria-selected={isSelected}
              style={{ animationDelay: `${idx * 35}ms` }}
              className="term-line-enter"
            >
              {entry.kind === "route" && entry.href ? (
                <Link
                  href={entry.href}
                  onMouseEnter={() => onSelectIndex(idx)}
                  onFocus={() => onSelectIndex(idx)}
                  className={`block px-3 py-2.5 min-h-[44px] flex items-center transition-colors ${
                    isSelected
                      ? "bg-[#39FF88] text-[#050807]"
                      : "text-[#FFB000] hover:bg-[#09150f]"
                  }`}
                >
                  {rowContent}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onSelectIndex(idx);
                    onOpenEntry(entry);
                  }}
                  onMouseEnter={() => onSelectIndex(idx)}
                  onFocus={() => onSelectIndex(idx)}
                  className={`w-full text-left px-3 py-2.5 min-h-[44px] flex items-center cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[#39FF88] text-[#050807]"
                      : "text-[#FFB000] hover:bg-[#09150f]"
                  }`}
                >
                  {rowContent}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {/* File Preview Pane */}
      {activePreview && (
        <div
          key={activePreview.id}
          aria-live="polite"
          className="term-line-enter border border-[#244031] bg-[#050807] p-3 text-xs flex flex-col gap-1"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-[#39FF88] font-bold uppercase tracking-wider">
              {activePreview.previewLines
                ? `PREVIEW: ${activePreview.name}.${activePreview.ext}`
                : `INFO: ${activePreview.name}`}
            </span>
            <span className="text-[#82948A]">{activePreview.sizeLabel}</span>
          </div>
          {activePreview.previewLines ? (
            activePreview.previewLines.map((line, i) => (
              <pre
                key={i}
                className="font-mono whitespace-pre-wrap text-[#FFB000] leading-relaxed"
              >
                {line || " "}
              </pre>
            ))
          ) : (
            <>
              <pre className="font-mono text-[#FFB000]">
                TYPE    : {activePreview.ext}
              </pre>
              <pre className="font-mono text-[#FFB000]">
                STATUS  : {activePreview.status}
              </pre>
              <pre className="font-mono text-[#FFB000]">
                TARGET  : {activePreview.href ?? "—"}
              </pre>
              <pre className="font-mono text-[#82948A] mt-1">
                {activePreview.description}
              </pre>
              {activePreview.href && (
                <Link
                  href={activePreview.href}
                  className="retro-btn mt-2 inline-block text-xs font-bold text-[#39FF88] border border-[#39FF88] px-2 py-1 hover:bg-[#39FF88] hover:text-[#050807] min-h-[36px]"
                >
                  → Open {activePreview.href}
                </Link>
              )}
            </>
          )}
        </div>
      )}

      {/* Mysterious Transmission Indicator unlocked after sector recovery */}
      {allSalvaged && (
        <div className="retro-pop-in border-2 border-[#00E5FF] bg-[#050807] p-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#00E5FF] font-bold">
            <span className="sector-pulse inline-block w-2 h-2 bg-[#00E5FF]" aria-hidden="true" />
            <span>SIGNAL DETECTED: THE FORGOTTEN TRANSMISSION — 1998</span>
          </div>
          <button
            type="button"
            onClick={onOpenTransmission}
            className="retro-btn px-3 py-1.5 bg-[#00E5FF] text-[#050807] font-bold hover:bg-[#39FF88] cursor-pointer min-h-[36px]"
          >
            DECODE SIGNAL
          </button>
        </div>
      )}

      {/* Hidden Easter Egg hint (shown after SYSOP unlock) */}
      {sysopUnlocked && (
        <div className="border border-[#FFB000] bg-[#050807] p-2.5 text-xs text-[#FFB000] flex items-center justify-between">
          <span>⚠ SYSOP.LOG decrypted — check directory</span>
          <button
            type="button"
            onClick={onOpenSysop}
            className="retro-btn text-[#FFB000] border border-[#FFB000] px-2 py-0.5 hover:bg-[#FFB000] hover:text-[#050807] cursor-pointer min-h-[32px]"
          >
            VIEW
          </button>
        </div>
      )}
    </section>
  );
}
