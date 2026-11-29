import Link from "next/link";
import { RetroPageShell } from "@/components/RetroPageShell";

export default function AboutPage() {
  return (
    <RetroPageShell activePath="/about">
      <section className="crt-panel p-4 sm:p-6 flex flex-col gap-3">
        <p className="text-xs uppercase tracking-widest text-[#b8ab8e]">
          DIRECTORY // /about
        </p>
        <h1 className="text-xl font-bold tracking-wide">
          ABOUT THE SIDE-B MACHINE
        </h1>
        <p className="text-sm leading-relaxed text-[#ffcf7b] max-w-2xl">
          Built for the <span className="text-[#9dff7a]">haX.baby 404 Hackathon</span>{" "}
          (Transmission #002 — File 04-C: Old Computer), SIDE-B imagines a
          late-1990s lab workstation running an honest disk-recovery utility
          when a visitor requests a sector that no longer exists.
        </p>
        <p className="text-sm leading-relaxed text-[#b8ab8e] max-w-2xl">
          Instead of a dead-end error card, every missing URL triggers a real
          HTTP 404 response with fuzzy route recovery, keyboard-first directory
          browsing, and a flip-to-Side-B floppy salvage interaction.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-block px-3 py-2 border border-[#ffcf7b] text-xs font-bold hover:bg-[#ffcf7b] hover:text-[#1a1a16]"
          >
            [F1] Return to /
          </Link>
        </div>
      </section>
    </RetroPageShell>
  );
}
