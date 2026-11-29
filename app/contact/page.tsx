import Link from "next/link";
import { RetroPageShell } from "@/components/RetroPageShell";

export default function ContactPage() {
  return (
    <RetroPageShell activePath="/contact">
      <section className="crt-panel p-4 sm:p-6 flex flex-col gap-3">
        <p className="text-xs uppercase tracking-widest text-[#b8ab8e]">
          DIRECTORY // /contact
        </p>
        <h1 className="text-xl font-bold tracking-wide">
          TRANSMISSION RELAY &amp; MAINTAINER
        </h1>
        <p className="text-sm text-[#ffcf7b] max-w-2xl leading-relaxed">
          If you followed a broken link to this workstation, you can return to
          any mounted directory above or inspect the hackathon submission repo
          for <span className="text-[#9dff7a]">INSERT DISK 404</span>.
        </p>
        <div className="pt-1">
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
