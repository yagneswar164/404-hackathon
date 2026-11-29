"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  DISK_ENTRIES,
  DiskEntry,
  SALVAGE_SECTORS,
  SECTOR_FRAGMENTS,
  SYSOP_MESSAGE,
} from "@/lib/diskData";
import { matchRoutes } from "@/lib/routes";
import { soundEngine } from "@/lib/sound";
import { BootSequence } from "./chkdsk/BootSequence";
import { DirectoryExplorer } from "./chkdsk/DirectoryExplorer";
import { FloppyDrive } from "./chkdsk/FloppyDrive";
import { ForgottenTransmissionModal } from "./chkdsk/ForgottenTransmissionModal";
import { KeyboardHelp } from "./chkdsk/KeyboardHelp";
import { CompletionDialog, SysopDialog } from "./chkdsk/RecoveryDialog";
import { SectorRecovery } from "./chkdsk/SectorRecovery";
import { TerminalConsole } from "./chkdsk/TerminalConsole";

type DiskSide = "A" | "B";
type FloppyAnim = "idle" | "inserting" | "ejecting";

const TOTAL_SECTORS = 64;
const SALVAGE_SET = new Set<number>(SALVAGE_SECTORS);

function makeBootLines(path: string): string[] {
  const truncated = path.length > 28 ? path.slice(0, 25) + "..." : path;
  return [
    "BIOS v2.4 (1998) — 640K BASE MEMORY OK",
    `FAULT AT INODE ${truncated.toUpperCase()} — SECTOR 404`,
    "LOADING CHKDSK // SIDE-B RECOVERY SHELL...",
    "READY — 6 VERIFIED ROUTES INTACT.",
  ];
}

// Konami-ish hidden sequence: up up down down left right b a
const SYSOP_SEQUENCE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getReducedMotionSnapshot = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const getReducedMotionServerSnapshot = () => false;

const subscribeEmpty = () => () => {};
const getHydratedSnapshot = () => true;
const getHydratedServerSnapshot = () => false;

export function ChkdskNotFound() {
  const rawPathname = usePathname();
  const isHydrated = useSyncExternalStore(
    subscribeEmpty,
    getHydratedSnapshot,
    getHydratedServerSnapshot
  );
  const pathname = isHydrated ? rawPathname || "/unknown" : "/unknown";
  const router = useRouter();

  const dynamicError = useMemo(() => {
    const seg = pathname.replace(/^\//, "").split("/")[0].toLowerCase();
    if (!seg || seg === "unknown") {
      return {
        headline: "SECTOR 404 — ADDRESS UNRESOLVABLE",
        sub: "No directory entry exists at this address.",
      };
    }
    if (seg.startsWith("api")) {
      return {
        headline: "API ENDPOINT NOT FOUND — SECTOR 404",
        sub: "The requested API surface does not exist on this volume.",
      };
    }
    if (
      seg.startsWith("admin") ||
      seg.startsWith("dashboard") ||
      seg.startsWith("panel")
    ) {
      return {
        headline: "ACCESS RESTRICTED — SECTOR 404",
        sub: "No administrative endpoint is mounted at this path.",
      };
    }
    if (/\.(html?|php|asp|jsp)$/.test(seg)) {
      return {
        headline: "LEGACY FILE NOT FOUND — SECTOR 404",
        sub: "This server does not serve legacy flat-file extensions.",
      };
    }
    if (seg.length > 24) {
      return {
        headline: "INODE OVERFLOW — SECTOR 404",
        sub: "The requested path exceeds the maximum node address length.",
      };
    }
    if (/^\d+$/.test(seg)) {
      return {
        headline: `NUMERIC INODE ${seg} — SECTOR 404`,
        sub: "No block device maps to this numeric identifier.",
      };
    }
    const depth = pathname.replace(/^\//, "").split("/").filter(Boolean).length;
    if (depth >= 2) {
      return {
        headline: "SUBDIRECTORY NOT FOUND — SECTOR 404",
        sub: `No nested path is mounted at ${pathname}.`,
      };
    }
    return {
      headline: "DISK READ ERROR — SECTOR 404 NOT FOUND",
      sub: `The file or directory at ${pathname} could not be mounted from Volume SIDE-A.`,
    };
  }, [pathname]);

  const [diskSide, setDiskSide] = useState<DiskSide>("A");
  const [floppyAnim, setFloppyAnim] = useState<FloppyAnim>("idle");
  const [isScanning, setIsScanning] = useState(false);
  const [scanIndex, setScanIndex] = useState<number>(-1);
  const [salvaged, setSalvaged] = useState<number[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [activePreviewId, setActivePreviewId] = useState<string>("readme");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [sysopUnlocked, setSysopUnlocked] = useState(false);
  const [showSysop, setShowSysop] = useState(false);
  const [bootStep, setBootStep] = useState(0);
  const [bootSkipped, setBootSkipped] = useState(false);
  const [sectorNote, setSectorNote] = useState<string | null>(null);
  const [recoveringSectors, setRecoveringSectors] = useState<number[]>([]);
  const [showHelp, setShowHelp] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [showTransmission, setShowTransmission] = useState(false);
  const [termInput, setTermInput] = useState("");
  const [termLog, setTermLog] = useState<string[]>([
    "CHKDSK // SIDE-B INTERACTIVE SHELL READY.",
    "TYPE 'HELP' FOR COMMANDS (DIR, SCAN, RECOVER, STATUS, HOME, SYSOP, TRANSMIT).",
  ]);
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const termInputRef = useRef<HTMLInputElement | null>(null);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const bootLines = useMemo(() => makeBootLines(pathname), [pathname]);

  // Track timers for clean unmount
  const seqRef = useRef<number>(0);
  const flipTimerRef = useRef<number | null>(null);
  const salvageTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = salvageTimersRef.current;
    return () => {
      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
      }
      for (const id of timers) {
        window.clearTimeout(id);
      }
    };
  }, []);

  const bootDone =
    prefersReducedMotion || bootSkipped || bootStep >= bootLines.length;

  useEffect(() => {
    if (bootDone) return;
    const timer = window.setTimeout(() => {
      setBootStep((prev) => prev + 1);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [bootDone, bootStep]);

  const handleSkipBoot = useCallback(() => {
    setBootSkipped(true);
    setBootStep(4);
    soundEngine.play("click");
  }, []);

  useEffect(() => {
    soundEngine.setConfig(soundEnabled, 0.35);
  }, [soundEnabled]);

  const allSalvaged = salvaged.length === SALVAGE_SECTORS.length;

  const visibleEntries: DiskEntry[] = useMemo(() => {
    const base = DISK_ENTRIES.filter((e) => !e.sideBOnly || diskSide === "B");
    const extras: DiskEntry[] = [];

    if (diskSide === "B" && allSalvaged) {
      extras.push({
        id: "recovery-1998",
        name: "RECOVERY_1998",
        ext: "TXT",
        sizeLabel: "0.6 KB",
        status: "RECOVERED",
        kind: "file",
        sideBOnly: true,
        description: "Reassembled log from salvaged Side-B sectors.",
        previewLines: [
          "=== RECOVERY_1998.TXT [SALVAGED] ===",
          SECTOR_FRAGMENTS[12],
          SECTOR_FRAGMENTS[27],
          SECTOR_FRAGMENTS[44],
          "====================================",
          "STATUS: 3/3 SECTORS REASSEMBLED.",
        ],
      });
    }

    if (sysopUnlocked) {
      extras.push({
        id: "sysop-log",
        name: "SYSOP",
        ext: "LOG",
        sizeLabel: "0.4 KB",
        status: "RECOVERED",
        kind: "file",
        sideBOnly: false,
        description: "Private SYSOP message — classified.",
        previewLines: SYSOP_MESSAGE,
      });
    }

    return [...base, ...extras];
  }, [diskSide, allSalvaged, sysopUnlocked]);

  const topMatches = useMemo(
    () => matchRoutes(pathname).slice(0, 3),
    [pathname]
  );

  const activePreview = useMemo(() => {
    return (
      visibleEntries.find((e) => e.id === activePreviewId) ??
      visibleEntries.find((e) => e.kind === "file") ??
      visibleEntries[0]
    );
  }, [visibleEntries, activePreviewId]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setConfig(next, 0.35);
      if (next) soundEngine.play("click");
      return next;
    });
  }, []);

  const handleFlipDisk = useCallback(() => {
    if (floppyAnim !== "idle" || isScanning) return;

    if (diskSide === "B") {
      if (!prefersReducedMotion) {
        setFloppyAnim("ejecting");
        flipTimerRef.current = window.setTimeout(() => {
          flipTimerRef.current = null;
          setDiskSide("A");
          setFloppyAnim("idle");
          setIsScanning(false);
          setScanIndex(-1);
          setSalvaged([]);
          setShowCompletion(false);
          setShowTransmission(false);
          setSectorNote(null);
          setActivePreviewId("readme");
          setSelectedIndex(0);
        }, 350);
      } else {
        setDiskSide("A");
        setIsScanning(false);
        setScanIndex(-1);
        setSalvaged([]);
        setShowCompletion(false);
        setShowTransmission(false);
        setSectorNote(null);
        setActivePreviewId("readme");
        setSelectedIndex(0);
      }
      soundEngine.play("diskFlip");
      return;
    }

    soundEngine.play("diskFlip");
    if (!prefersReducedMotion) {
      setFloppyAnim("inserting");
      flipTimerRef.current = window.setTimeout(() => {
        flipTimerRef.current = null;
        setDiskSide("B");
        setFloppyAnim("idle");
        setActivePreviewId("side-b-log");
        setIsScanning(true);
        setScanIndex(0);
      }, 550);
    } else {
      setDiskSide("B");
      setActivePreviewId("side-b-log");
    }
  }, [diskSide, floppyAnim, isScanning, prefersReducedMotion]);

  // Sector scan sweep animation
  useEffect(() => {
    if (!isScanning) return;
    const timer = window.setInterval(() => {
      setScanIndex((prev) => {
        if (prev >= TOTAL_SECTORS - 1) {
          window.clearInterval(timer);
          setIsScanning(false);
          return -1;
        }
        return prev + 4;
      });
    }, 65);
    return () => window.clearInterval(timer);
  }, [isScanning]);

  const handleSalvageSector = useCallback(
    (sectorNum: number) => {
      if (diskSide !== "B" || isScanning) return;
      if (!SALVAGE_SET.has(sectorNum)) return;
      if (salvaged.includes(sectorNum) || recoveringSectors.includes(sectorNum))
        return;

      const finalizeSalvage = () => {
        setRecoveringSectors((prev) => prev.filter((s) => s !== sectorNum));
        setSalvaged((prev) => {
          if (prev.includes(sectorNum)) return prev;
          const next = [...prev, sectorNum];
          if (next.length === SALVAGE_SECTORS.length) {
            soundEngine.play("puzzleSolved");
            setActivePreviewId("recovery-1998");
            setSysopUnlocked(true);
            setShowCompletion(true);
            setSectorNote(
              "ALL 3 ORPHAN SECTORS RECOVERED — RECOVERY_1998.TXT, SYSOP.LOG & TRANSMISSION #002 UNLOCKED."
            );
          } else {
            soundEngine.play("salvage");
            setSectorNote(
              `SECTOR #${sectorNum} RECOVERED (${next.length}/${SALVAGE_SECTORS.length}).`
            );
          }
          return next;
        });
      };

      if (prefersReducedMotion) {
        finalizeSalvage();
      } else {
        setRecoveringSectors((prev) =>
          prev.includes(sectorNum) ? prev : [...prev, sectorNum]
        );
        setSectorNote(`RECOVERING SECTOR #${sectorNum}...`);
        soundEngine.play("key");
        const id = window.setTimeout(finalizeSalvage, 250);
        salvageTimersRef.current.push(id);
      }
    },
    [diskSide, isScanning, recoveringSectors, salvaged, prefersReducedMotion]
  );

  const handleResetSectors = useCallback(() => {
    setSalvaged([]);
    setRecoveringSectors([]);
    setShowCompletion(false);
    setShowTransmission(false);
    setSectorNote(
      "SECTOR RECOVERY STATE RESET. SELECT #12, #27, OR #44 TO RECOVER."
    );
    soundEngine.play("click");
  }, []);

  const handleOpenEntry = useCallback(
    (entry: DiskEntry) => {
      if (entry.kind === "route" && entry.href) {
        soundEngine.play("click");
        router.push(entry.href);
      } else {
        soundEngine.play("fileOpen");
        setActivePreviewId(entry.id);
      }
    },
    [router]
  );

  const handleRunCommand = useCallback(
    (rawCmd: string) => {
      const trimmed = rawCmd.trim();
      if (!trimmed) return;
      const parts = trimmed.split(/\s+/);
      const cmd = parts[0].toUpperCase();
      const arg = parts[1]?.toUpperCase();

      setCmdHistory((prev) => [trimmed, ...prev.slice(0, 19)]);
      setHistoryIdx(-1);
      setTermInput("");
      soundEngine.play("key");

      const append = (lines: string[]) =>
        setTermLog((prev) => [...prev.slice(-24), `A:\\> ${trimmed}`, ...lines]);

      switch (cmd) {
        case "HELP":
          append([
            "COMMANDS: HELP, DIR, LS, SCAN, RECOVER [12|27|44],",
            "          STATUS, ABOUT, HOME, CLEAR, WHOAMI, SYSOP, TRANSMIT",
          ]);
          break;
        case "DIR":
        case "LS":
          append(
            visibleEntries.map(
              (e) =>
                `[${e.ext}] ${e.name.padEnd(14, " ")} ${e.status} (${e.sizeLabel})`
            )
          );
          break;
        case "SCAN":
          if (diskSide === "A") {
            append(["INSERTING DISK SIDE-B AND STARTING FILESYSTEM SCAN..."]);
            handleFlipDisk();
          } else if (!isScanning) {
            setIsScanning(true);
            setScanIndex(0);
            append(["RE-SCANNING VOLUME SIDE-B (64 BLOCKS)..."]);
          } else {
            append(["SCAN ALREADY IN PROGRESS."]);
          }
          break;
        case "RECOVER": {
          if (diskSide === "A") {
            append(["DISK SIDE-B NOT MOUNTED. INSERTING SIDE-B FIRST..."]);
            handleFlipDisk();
            break;
          }
          const targetNum = arg
            ? parseInt(arg, 10)
            : SALVAGE_SECTORS.find((s) => !salvaged.includes(s));
          if (targetNum && SALVAGE_SET.has(targetNum)) {
            if (salvaged.includes(targetNum)) {
              append([`SECTOR #${targetNum} IS ALREADY RECOVERED.`]);
            } else {
              handleSalvageSector(targetNum);
              append([`INITIATING RECOVERY ON ORPHAN SECTOR #${targetNum}...`]);
            }
          } else if (salvaged.length === SALVAGE_SECTORS.length) {
            append([
              "ALL 3 ORPHAN SECTORS ALREADY RECOVERED. TYPE 'TRANSMIT' TO DECODE SIGNAL.",
            ]);
          } else {
            append(["SPECIFY SECTOR #12, #27, OR #44 (E.G. RECOVER 12)."]);
          }
          break;
        }
        case "STATUS":
          append([
            `VOLUME: SIDE-${diskSide} | SCAN: ${
              isScanning ? "RUNNING" : "IDLE"
            } | SALVAGED: ${salvaged.length}/${SALVAGE_SECTORS.length}`,
            `MISSING PATH: ${pathname} | SYSOP: ${
              sysopUnlocked ? "UNLOCKED" : "LOCKED"
            }`,
          ]);
          break;
        case "WHOAMI":
          append(["OPERATOR: GUEST-04C // CLEARANCE: RECOVERY TERMINAL"]);
          break;
        case "ABOUT":
          append(["MOUNTING /about ..."]);
          router.push("/about");
          break;
        case "HOME":
          append(["RETURNING TO ROOT (/)..."]);
          router.push("/");
          break;
        case "CLEAR":
          setTermLog(["TERMINAL BUFFER CLEARED."]);
          break;
        case "SYSOP":
          setSysopUnlocked(true);
          setShowSysop(true);
          setActivePreviewId("sysop-log");
          soundEngine.play("achievement");
          append(["ACCESS GRANTED: SYSOP PRIVATE LOG DECRYPTED."]);
          break;
        case "TRANSMIT":
        case "SIGNAL":
          if (!allSalvaged) {
            append([
              "SIGNAL LOCKED: SALVAGE SECTORS #12, #27, AND #44 ON SIDE-B FIRST.",
            ]);
          } else {
            setShowTransmission(true);
            soundEngine.play("windowOpen");
            append(["MOUNTING THE FORGOTTEN TRANSMISSION — 1998..."]);
          }
          break;
        default:
          soundEngine.play("error");
          append([`BAD COMMAND OR FILE NAME: "${trimmed}" — TYPE HELP.`]);
      }
    },
    [
      visibleEntries,
      diskSide,
      isScanning,
      salvaged,
      allSalvaged,
      pathname,
      sysopUnlocked,
      handleFlipDisk,
      handleSalvageSector,
      router,
    ]
  );

  const handleBack = useCallback(() => {
    soundEngine.play("click");
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }, [router]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (inInput) return;

      // Block global shortcuts while any modal is open (let Escape fall through)
      const modalOpen =
        showTransmission || showCompletion || showSysop || showHelp;
      if (modalOpen && e.key !== "Escape") return;

      if (e.key === SYSOP_SEQUENCE[seqRef.current]) {
        seqRef.current += 1;
        if (seqRef.current === SYSOP_SEQUENCE.length) {
          seqRef.current = 0;
          setSysopUnlocked(true);
          setShowSysop(true);
          setActivePreviewId("sysop-log");
          soundEngine.play("achievement");
        }
      } else {
        seqRef.current = 0;
      }

      if (!bootDone && e.key === " ") {
        e.preventDefault();
        handleSkipBoot();
        return;
      }

      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        soundEngine.play("key");
        setSelectedIndex((prev) => (prev + 1) % visibleEntries.length);
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        soundEngine.play("key");
        setSelectedIndex(
          (prev) => (prev - 1 + visibleEntries.length) % visibleEntries.length
        );
      } else if (e.key === "Enter" && showCompletion) {
        e.preventDefault();
        setShowCompletion(false);
      } else if (e.key === "Enter" && target === document.body) {
        e.preventDefault();
        const current = visibleEntries[selectedIndex];
        if (current) handleOpenEntry(current);
      } else if (e.key === "F1") {
        e.preventDefault();
        soundEngine.play("windowOpen");
        setShowHelp((prev) => !prev);
      } else if (e.key === "h" || e.key === "H") {
        e.preventDefault();
        soundEngine.play("click");
        router.push("/");
      } else if (e.key === "F2" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        if (!e.repeat) handleFlipDisk();
      } else if (e.key === "Escape") {
        e.preventDefault();
        if (showTransmission) {
          setShowTransmission(false);
        } else if (showCompletion) {
          setShowCompletion(false);
        } else if (showSysop) {
          setShowSysop(false);
        } else if (showHelp) {
          setShowHelp(false);
        } else {
          handleBack();
        }
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        toggleSound();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    visibleEntries,
    selectedIndex,
    handleOpenEntry,
    handleFlipDisk,
    handleBack,
    toggleSound,
    showTransmission,
    showCompletion,
    showSysop,
    showHelp,
    bootDone,
    handleSkipBoot,
    router,
  ]);

  const scanPercent = isScanning
    ? Math.min(100, Math.round(((scanIndex + 1) / TOTAL_SECTORS) * 100))
    : diskSide === "B"
    ? 100
    : 0;

  const driveStatus = isScanning
    ? `SCANNING ${scanPercent}%`
    : diskSide === "B"
    ? "SIDE-B MOUNTED"
    : floppyAnim === "inserting"
    ? "INSERTING..."
    : floppyAnim === "ejecting"
    ? "EJECTING..."
    : "SIDE-A MOUNTED";

  return (
    <div className="relative min-h-screen bg-[#050807] text-[#FFB000] flex flex-col">
      <a
        href="#chkdsk-main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[60] focus:px-3 focus:py-2 focus:bg-[#39FF88] focus:text-[#050807] focus:font-bold focus:text-sm"
      >
        Skip to main content
      </a>

      <div
        className="crt-circuit-grid pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
      />
      <div
        className="crt-scanlines pointer-events-none fixed inset-0 z-40"
        aria-hidden="true"
      />
      <div
        className="crt-light-band pointer-events-none fixed inset-x-0 top-0 z-30"
        aria-hidden="true"
      />
      <div
        className="crt-noise pointer-events-none fixed inset-0 z-30"
        aria-hidden="true"
      />
      <div
        className="crt-vignette pointer-events-none fixed inset-0 z-30"
        aria-hidden="true"
      />
      <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden="true">
        <span className="crt-dust absolute top-[18%] left-[12%] w-1 h-1 bg-[#39FF88]/40 rounded-full" />
        <span className="crt-dust absolute top-[42%] left-[78%] w-1 h-1 bg-[#FFB000]/35 rounded-full" style={{ animationDelay: "2.1s" }} />
        <span className="crt-dust absolute top-[68%] left-[28%] w-1 h-1 bg-[#00E5FF]/35 rounded-full" style={{ animationDelay: "4.3s" }} />
        <span className="crt-dust absolute top-[82%] left-[64%] w-1 h-1 bg-[#39FF88]/30 rounded-full" style={{ animationDelay: "1.4s" }} />
      </div>

      {showTransmission && (
        <ForgottenTransmissionModal
          onClose={() => setShowTransmission(false)}
        />
      )}

      {showCompletion && !showTransmission && (
        <CompletionDialog
          onClose={() => setShowCompletion(false)}
          onOpenTransmission={() => {
            setShowCompletion(false);
            setShowTransmission(true);
            soundEngine.play("windowOpen");
          }}
        />
      )}

      {showHelp && <KeyboardHelp onClose={() => setShowHelp(false)} />}

      {showSysop && <SysopDialog onClose={() => setShowSysop(false)} />}

      {!bootDone && (
        <BootSequence
          bootDone={bootDone}
          bootLines={bootLines}
          bootStep={bootStep}
          onSkipBoot={handleSkipBoot}
        />
      )}

      <div
        className={`${
          bootDone ? "crt-power-on" : "opacity-0 pointer-events-none"
        } relative z-10 mx-auto w-full max-w-6xl flex-1 flex flex-col px-3 py-3 sm:px-6 sm:py-5 gap-3`}
      >
        {/* Top Status Strip */}
        <header className="crt-panel px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-bold tracking-wider">
            <span className="bg-[#39FF88] text-[#050807] px-1.5 py-0.5">
              CHKDSK // SIDE-B
            </span>
            <span className="text-[#82948A] hidden sm:inline">v2.4 (1998)</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`px-2 py-0.5 border font-bold ${
                diskSide === "B"
                  ? "border-[#39FF88] text-[#39FF88]"
                  : "border-[#FFB000] text-[#FFB000]"
              }`}
            >
              {diskSide === "A" ? "DISK A: PRIMARY" : "DISK B: BACKUP"}
            </span>
            <span className="px-2 py-0.5 border border-[#FF4545] text-[#FF4545] font-bold">
              HTTP 404
            </span>
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              className="retro-btn px-2.5 py-1 border border-[#244031] text-[#82948A] hover:border-[#39FF88] hover:text-[#39FF88] cursor-pointer min-h-[32px]"
            >
              AUDIO: {soundEnabled ? "ON" : "MUTED"}
            </button>
          </div>
        </header>

        {bootDone && (
          <BootSequence
            bootDone={bootDone}
            bootLines={bootLines}
            bootStep={bootStep}
            onSkipBoot={handleSkipBoot}
          />
        )}

        {/* Main 2-Column Workspace */}
        <main
          id="chkdsk-main"
          className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 items-start"
        >
          {/* Left Column */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            {/* Error & Recovery Banner */}
            <section
              aria-labelledby="error-heading"
              className="crt-panel p-4 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2 border-b border-[#244031] pb-2.5">
                <h1
                  id="error-heading"
                  className="crt-glow text-base sm:text-xl font-bold tracking-wide text-[#FFB000]"
                >
                  {dynamicError.headline}
                  <span
                    className="crt-cursor inline-block ml-1.5 text-[#39FF88]"
                    aria-hidden="true"
                  >
                    █
                  </span>
                </h1>
              </div>
              <p className="text-sm leading-relaxed text-[#FFB000]">
                The requested path{" "}
                <code className="bg-[#050807] border border-[#244031] px-1.5 py-0.5 text-[#FF4545] break-words">
                  {pathname}
                </code>{" "}
                {dynamicError.sub}
              </p>
              <p className="text-xs text-[#82948A]">
                6 verified routes survived on this disk. Select a suggested
                match below or browse the directory to continue.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href="/"
                  className="retro-btn px-4 py-2.5 bg-[#39FF88] text-[#050807] font-bold text-sm hover:bg-[#FFB000] min-h-[44px] inline-flex items-center"
                >
                  Return to Root (/)
                </Link>
                <button
                  type="button"
                  onClick={handleBack}
                  className="retro-btn px-4 py-2.5 border-2 border-[#244031] text-[#FFB000] text-sm hover:border-[#FFB000] hover:bg-[#09150f] cursor-pointer min-h-[44px]"
                >
                  [Esc] Go Back
                </button>
                <button
                  type="button"
                  onClick={() => termInputRef.current?.focus()}
                  className="retro-btn px-4 py-2.5 border-2 border-[#244031] text-[#00E5FF] text-sm hover:border-[#00E5FF] hover:bg-[#09150f] cursor-pointer min-h-[44px]"
                >
                  Search / Recover
                </button>
              </div>
              {/* Intelligent Route Recovery */}
              <div className="border border-[#244031] bg-[#050807] p-3 flex flex-col gap-2">
                <div className="text-xs uppercase tracking-wider text-[#39FF88] font-bold">
                  INTELLIGENT ROUTE RECOVERY (CLOSEST MATCHES)
                </div>
                <div className="flex flex-col gap-1.5">
                  {topMatches.map((match) => (
                    <Link
                      key={match.route.path}
                      href={match.route.path}
                      className="retro-btn flex flex-col gap-0.5 px-2.5 py-2 border border-[#244031] hover:border-[#39FF88] hover:bg-[#09150f] text-xs min-h-[40px]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-[#FFB000]">
                          {match.route.path}{" "}
                          <span className="font-normal text-[#82948A]">
                            — {match.route.title}
                          </span>
                        </span>
                        <span className="text-[#39FF88] shrink-0 font-bold">
                          {match.confidence}% match
                        </span>
                      </div>
                      <span className="text-[#82948A] text-[10px] leading-tight">
                        {match.route.description}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>

            <DirectoryExplorer
              diskSide={diskSide}
              visibleEntries={visibleEntries}
              selectedIndex={selectedIndex}
              activePreview={activePreview}
              sysopUnlocked={sysopUnlocked}
              allSalvaged={allSalvaged}
              onSelectIndex={setSelectedIndex}
              onOpenEntry={handleOpenEntry}
              onOpenSysop={() => {
                setActivePreviewId("sysop-log");
                setShowSysop(true);
              }}
              onOpenTransmission={() => {
                setShowTransmission(true);
                soundEngine.play("windowOpen");
              }}
            />

            <TerminalConsole
              termLog={termLog}
              termInput={termInput}
              cmdHistory={cmdHistory}
              historyIdx={historyIdx}
              termInputRef={termInputRef}
              onChangeInput={setTermInput}
              onChangeHistoryIdx={setHistoryIdx}
              onRunCommand={handleRunCommand}
            />
          </div>

          {/* Right Column: Floppy Drive Bay + Damage Map + Sector Platter */}
          <aside className="lg:col-span-5 flex flex-col gap-3">
            <FloppyDrive
              diskSide={diskSide}
              floppyAnim={floppyAnim}
              isScanning={isScanning}
              isRecovering={recoveringSectors.length > 0}
              scanPercent={scanPercent}
              driveStatus={driveStatus}
              onFlipDisk={handleFlipDisk}
            >
              <SectorRecovery
                diskSide={diskSide}
                isScanning={isScanning}
                scanIndex={scanIndex}
                salvaged={salvaged}
                recoveringSectors={recoveringSectors}
                sectorNote={sectorNote}
                allSalvaged={allSalvaged}
                onSalvageSector={handleSalvageSector}
                onResetSectors={handleResetSectors}
                onSetSectorNote={setSectorNote}
                onPreviewRecovery={() => setActivePreviewId("recovery-1998")}
              />
            </FloppyDrive>
          </aside>
        </main>

        {/* Bottom Function-Key Bar */}
        <footer className="crt-panel px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#82948A]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link
              href="/"
              aria-label="Return to Home page (H)"
              className="text-[#39FF88] hover:text-[#FFB000] font-bold"
            >
              [H] Home /
            </Link>
            <button
              type="button"
              onClick={() => {
                soundEngine.play("windowOpen");
                setShowHelp((prev) => !prev);
              }}
              aria-label={
                showHelp ? "Close Help overlay (F1)" : "Open Help overlay (F1)"
              }
              className="retro-btn text-[#FFB000] hover:text-[#39FF88] cursor-pointer px-1"
            >
              [F1] Help
            </button>
            <button
              type="button"
              onClick={handleFlipDisk}
              aria-label={
                diskSide === "B"
                  ? "Eject SIDE-B disk (F2)"
                  : "Insert SIDE-B disk (F2)"
              }
              className="retro-btn text-[#FFB000] hover:text-[#39FF88] cursor-pointer px-1"
            >
              [F2] {diskSide === "B" ? "Eject SIDE-B" : "Insert SIDE-B"}
            </button>
            <span className="hidden sm:inline">[↑↓] Select</span>
            <span className="hidden sm:inline">[Enter] Open</span>
            <button
              type="button"
              onClick={handleBack}
              aria-label="Go back (Escape)"
              className="retro-btn text-[#FFB000] hover:text-[#39FF88] cursor-pointer px-1"
            >
              [Esc] Back
            </button>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? "Mute audio (M)" : "Enable audio (M)"}
              className="retro-btn text-[#FFB000] hover:text-[#39FF88] cursor-pointer px-1"
            >
              [M] Sound: {soundEnabled ? "ON" : "OFF"}
            </button>
          </div>
          <span className="text-[#00E5FF]">INSERT DISK 404 // SIDE-B</span>
        </footer>
      </div>
    </div>
  );
}
