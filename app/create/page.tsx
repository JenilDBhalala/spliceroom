import type { Metadata } from "next";
import EditorLoader from "@/components/EditorLoader";
import EditorSkeleton from "@/components/EditorSkeleton";

export const metadata: Metadata = {
  title: "Editor",
  alternates: { canonical: "/create" },
  // The app itself has little text to rank; the home, tool and guide pages are what search should show.
  robots: { index: false, follow: true },
};

/** The editor. `/create?t=meme&size=story` opens it on a template and size. */
export default function CreatePage() {
  return <EditorLoader fallback={<EditorSkeleton />} />;
}
