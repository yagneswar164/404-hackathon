import Link from "next/link";
import { RetroPageShell } from "@/components/RetroPageShell";

const PROJECTS = [
  {
    code: "PRJ-01",
    name: "CHKDSK // SIDE-B",
    status: "ACTIVE",
    note: "Amber CRT disk-recovery 404 utility with floppy flip & sector salvage.",
  },
  {
    code: "PRJ-02",
    name: "FAT16-FUZZY",
    status: "OK",
    note: "Damerau-Levenshtein route matcher for recovering mistyped URLs.",
  },
  {
    code: "PRJ-03",
    name: "LOST-PROTOTYPE",
    status: "MISSING (404)",
    note: "Unlinked build sector — click below to inspect the real 404 recovery screen.",
    href: "/projects/lost-prototype",
  },
];

export default function ProjectsPage() {
  return (
    <RetroPageShell activePath="/projects">
      <section className="crt-panel p-4 sm:p-6 flex flex-col gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#b8ab8e]">
            DIRECTORY // /projects
          </p>
          <h1 className="text-xl font-bold tracking-wide mt-1">
            ARCHIVED EXPERIMENTS &amp; BUILDS
          </h1>
        </div>

        <div className="flex flex-col gap-2.5">
          {PROJECTS.map((p) => (
            <div
              key={p.code}
              className="border border-[#666258] bg-[#1a1a16] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div>
                <div className="text-sm font-bold text-[#ffcf7b]">
                  {p.code} — {p.name}
                </div>
                <p className="text-xs text-[#b8ab8e] mt-0.5">{p.note}</p>
              </div>
              {p.href ? (
                <Link
                  href={p.href}
                  className="shrink-0 px-3 py-1.5 border border-[#ff8a5b] text-[#ff8a5b] text-xs font-bold hover:bg-[#ff8a5b] hover:text-[#1a1a16]"
                >
                  Open Missing Sector →
                </Link>
              ) : (
                <span className="shrink-0 text-xs text-[#9dff7a] border border-[#9dff7a] px-2 py-1">
                  {p.status}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    </RetroPageShell>
  );
}
