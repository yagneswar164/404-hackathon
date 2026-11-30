import type { Metadata } from "next";
import { ShowcaseClient } from "@/components/showcase/ShowcaseClient";

export const metadata: Metadata = {
  title: "SIDE-B // Project Showcase — haX.baby 404 Hackathon",
  description:
    "Interactive showcase for SIDE-B // CHKDSK Recovery Terminal (FILE 04-C — Old Computer / Insert Disk 404).",
};

export default function ShowcasePage() {
  return <ShowcaseClient />;
}
