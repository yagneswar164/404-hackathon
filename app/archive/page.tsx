import Link from "next/link";
import { RetroPageShell } from "@/components/RetroPageShell";

const RECORDS = [
  { id: "REC-1998-01", title: "AMBER_PHOSPHOR_SPEC.TXT", size: "2.4 KB" },
  { id: "REC-1998-02", title: "FLOPPY_DRIVE_TIMING.LOG", size: "1.8 KB" },
  { id: "REC-1998-03", title: "INODE_TABLE_DUMP.DAT", size: "4.6 KB" },
];

export default function ArchivePage() {
  return (
    <RetroPageShell activePath="/archive">
      <section className="crt-panel p-4 sm:p-6 flex flex-col gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#b8ab8e]">
            DIRECTORY // /archive
          </p>
          <h1 className="text-xl font-bold tracking-wide mt-1">
            RECOVERED PUBLIC RECORDS
          </h1>
        </div>
        <div className="border border-[#666258] bg-[#1a1a16] divide-y divide-[#666258] text-xs">
          {RECORDS.map((r) => (
            <div
              key={r.id}
              className="px-3 py-2.5 flex items-center justify-between gap-2"
            >
              <span className="text-[#ffcf7b] font-bold">{r.title}</span>
              <span className="text-[#9dff7a]">{r.size} [VERIFIED]</span>
            </div>
          ))}
        </div>
        <div>
          <Link
            href="/"
            className="inline-block px-3 py-2 border border-[#ffcf7b] text-xs font-bold hover:bg-[#ffcf7b] hover:text-[#1a1a16]"
          >
            Return to Root (/)
          </Link>
        </div>
      </section>
    </RetroPageShell>
  );
}
