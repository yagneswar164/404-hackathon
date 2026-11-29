export interface DiskEntry {
  id: string;
  name: string;
  ext: string;
  sizeLabel: string;
  status: "OK" | "SALVAGE" | "RECOVERED";
  kind: "route" | "file";
  href?: string;
  sideBOnly?: boolean;
  description: string;
  previewLines?: string[];
}

export const DISK_ENTRIES: DiskEntry[] = [
  {
    id: "root",
    name: "/",
    ext: "DIR",
    sizeLabel: "1.0 KB",
    status: "OK",
    kind: "route",
    href: "/",
    description: "Main volume root and SIDE-B entry point.",
  },
  {
    id: "about",
    name: "/about",
    ext: "DIR",
    sizeLabel: "2.4 KB",
    status: "OK",
    kind: "route",
    href: "/about",
    description: "System architecture, machine history, and mission.",
  },
  {
    id: "projects",
    name: "/projects",
    ext: "DIR",
    sizeLabel: "4.1 KB",
    status: "OK",
    kind: "route",
    href: "/projects",
    description: "Archived experiments, retro builds, and prototypes.",
  },
  {
    id: "archive",
    name: "/archive",
    ext: "DIR",
    sizeLabel: "8.8 KB",
    status: "OK",
    kind: "route",
    href: "/archive",
    description: "Publicly restored records and recovered artifacts.",
  },
  {
    id: "profile",
    name: "/profile",
    ext: "DIR",
    sizeLabel: "1.9 KB",
    status: "OK",
    kind: "route",
    href: "/profile",
    description: "Operator profile, clearance, and session logs.",
  },
  {
    id: "contact",
    name: "/contact",
    ext: "DIR",
    sizeLabel: "1.2 KB",
    status: "OK",
    kind: "route",
    href: "/contact",
    description: "Transmission relay and maintainer coordinates.",
  },
  {
    id: "readme",
    name: "README",
    ext: "TXT",
    sizeLabel: "0.8 KB",
    status: "OK",
    kind: "file",
    description: "Volume SIDE-A recovery operator notes.",
    previewLines: [
      "VOLUME: SIDE-A (PRIMARY BOOT DISKETTE)",
      "BUILD : 1998-11-29 | FS: FAT-16 AMBER",
      "------------------------------",
      "If a requested URL lands on Sector 404,",
      "the directory pointer could not be mounted.",
      "",
      "All 6 core directories remain intact.",
      "Flip to DISK SIDE-B [F2] to inspect the",
      "backup platter and salvage orphaned blocks.",
    ],
  },
  {
    id: "side-b-log",
    name: "SIDE_B",
    ext: "LOG",
    sizeLabel: "1.4 KB",
    status: "SALVAGE",
    kind: "file",
    sideBOnly: true,
    description: "Backup platter manifest uncovered on Side-B.",
    previewLines: [
      "VOLUME: SIDE-B (ARCHIVAL FLIP)",
      "STATUS: 3 ORPHANED SECTORS (#12, #27, #44)",
      "------------------------------",
      "Select the 3 pulsing amber sectors in the",
      "platter map to reassemble RECOVERY_1998.TXT.",
    ],
  },
];

export const SALVAGE_SECTORS = [12, 27, 44] as const;

export const SECTOR_FRAGMENTS: Record<number, string> = {
  12: "FRAGMENT 1/3 [#12]: '1998-11-29 17:17 IST — Backup written to Side-B before power-down.'",
  27: "FRAGMENT 2/3 [#27]: 'All public routes verified. Only experimental paths were unlinked.'",
  44: "FRAGMENT 3/3 [#44]: 'If you are reading this, the amber CRT still boots. Welcome home, traveler.'",
};

export const BAD_SECTOR_INDEX = 4; // S-404 on Side-A

/** Six named damage sectors shown in the drive-bay damage map. */
export interface DamageSector {
  id: number;
  label: string;
  addr: string;
  kind: "corrupt" | "missing" | "recoverable";
  fragment?: string;
}

export const DAMAGE_SECTORS: DamageSector[] = [
  { id: 0, label: "BAD INODE", addr: "0x004", kind: "corrupt" },
  { id: 1, label: "MISSING DIR", addr: "0x01C", kind: "missing" },
  { id: 2, label: "S-404", addr: "0x1B4", kind: "corrupt" },
  { id: 3, label: "ORPHAN #12", addr: "0x0C0", kind: "recoverable", fragment: "12" },
  { id: 4, label: "ORPHAN #27", addr: "0x1B0", kind: "recoverable", fragment: "27" },
  { id: 5, label: "ORPHAN #44", addr: "0x2C0", kind: "recoverable", fragment: "44" },
];

/** Easter-egg SYSOP message unlocked by the hidden key sequence. */
export const SYSOP_MESSAGE = [
  "=== SYSOP PRIVATE LOG [EYES ONLY] ===",
  "DATE: 1998-11-29  TIME: 03:47 IST",
  "--------------------------------------",
  "If you found this, you know the combo.",
  "The disk was never lost. It was hidden.",
  "Side-B contains the last verified build",
  "before the lab was shut down at dawn.",
  "",
  "Three orphaned sectors hold the key.",
  "Recover them. The machine remembers.",
  "",
  "-- SYSOP-01 (do not distribute)",
  "======================================",
];
