import type { Idea } from "@/lib/ideas";
import { ideaHref } from "@/lib/ideas";
import { templateInfo } from "@/lib/templates";
import TemplateSample from "./TemplateSample";

/** One example post: its live preview, what it is, and a link that opens it in the editor. */
export default function IdeaCard({ idea }: { idea: Idea }) {
  return (
    // A plain link: the editor reads ?idea= once, when it first loads.
    <a href={ideaHref(idea.id)} className="group flex h-full flex-col gap-2 rounded-xl border border-line bg-panel p-2 hover:border-muted focus-visible:border-accent">
      <TemplateSample fmt={idea.fmt} size={idea.size} idea={idea.id} label={`Example: ${idea.title}`} className="rounded-lg" />
      <span className="px-1 text-sm font-semibold">{idea.title}</span>
      <span className="flex items-center justify-between gap-2 px-1 pb-1 text-xs text-muted">
        {templateInfo(idea.fmt).name}
        <span className="hidden flex-none font-semibold text-accent group-hover:underline sm:inline">Use this →</span>
      </span>
    </a>
  );
}
