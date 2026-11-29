"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormatId } from "@/types/post";
import { DRAFT_KEY, idbGet } from "@/lib/db";
import { templateInfo, TEMPLATES } from "@/lib/templates";

/**
 * The home page's main buttons. Someone with work in progress gets "Continue your …" first;
 * launching the installed app skips the home page and opens the editor.
 */
export default function HomeActions() {
  const [draft, setDraft] = useState<FormatId | null>(null);

  useEffect(() => {
    // Launching the installed app opens the editor (apps installed before it moved still start here).
    // Coming from inside the app, like the editor's logo, shows this page as usual.
    // (The page the browser first loaded; tapping the logo in the editor moves here without a new load.)
    const first = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.name ?? location.href;
    const launched = new URL(first).pathname === "/" && !document.referrer.startsWith(location.origin);
    if (launched && matchMedia("(display-mode: standalone)").matches) return location.replace("/create");
    idbGet<{ state?: { fmt?: FormatId } }>(DRAFT_KEY)
      .then((saved) => {
        const fmt = saved?.state?.fmt;
        // A template from an older version may be gone; only name ones that still exist.
        if (fmt && TEMPLATES.some((t) => t.id === fmt)) setDraft(fmt);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-3">
      {draft ? (
        <>
          <Link href="/create" className="btn btn-primary min-h-12 px-6 text-base">
            Continue your {templateInfo(draft).name.toLowerCase()}
          </Link>
          <a href="#templates" className="btn min-h-12 px-5 text-base">
            Start something new
          </a>
        </>
      ) : (
        <>
          <Link href="/create" className="btn btn-primary min-h-12 px-6 text-base">
            Start creating, free
          </Link>
          <a href="#templates" className="btn min-h-12 px-5 text-base">
            See templates
          </a>
        </>
      )}
    </div>
  );
}

