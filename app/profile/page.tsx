import Link from "next/link";
import { RetroPageShell } from "@/components/RetroPageShell";

export default function ProfilePage() {
  return (
    <RetroPageShell activePath="/profile">
      <section className="crt-panel p-4 sm:p-6 flex flex-col gap-3">
        <p className="text-xs uppercase tracking-widest text-[#b8ab8e]">
          DIRECTORY // /profile
        </p>
        <h1 className="text-xl font-bold tracking-wide">
          OPERATOR PROFILE // SYSOP-01
        </h1>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs border border-[#666258] bg-[#1a1a16] p-3">
          <div>
            <dt className="text-[#b8ab8e]">TERMINAL ID</dt>
            <dd className="text-[#ffcf7b] font-bold">WORKSTATION-1998-C</dd>
          </div>
          <div>
            <dt className="text-[#b8ab8e]">CLEARANCE</dt>
            <dd className="text-[#9dff7a] font-bold">RECOVERY_READ_WRITE</dd>
          </div>
          <div>
            <dt className="text-[#b8ab8e]">BOOT MEDIA</dt>
            <dd className="text-[#ffcf7b]">3.5&quot; DS/HD FLOPPY (SIDE-A/B)</dd>
          </div>
          <div>
            <dt className="text-[#b8ab8e]">DISPLAY</dt>
            <dd className="text-[#ffcf7b]">14&quot; AMBER PHOSPHOR CRT</dd>
          </div>
        </dl>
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
