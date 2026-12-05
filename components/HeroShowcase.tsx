"use client";

import { useId, useState } from "react";
import { ideaHref } from "@/lib/ideas";
import TemplateSample from "./TemplateSample";

const IDEA = "meme-sleep-early";
const START = { top: "Me: I'll sleep early tonight", bottom: "Also me at *2:47 AM*" };

/**
 * The home page hero's "try it": a real meme that redraws as you type, then opens in the editor
 * with your words. Shows what Spliceroom does in five seconds, without a tour.
 */
export default function HeroShowcase() {
  const [text, setText] = useState(START);
  const id = useId();
  // A plain link: the editor reads ?idea= (and the words) once, when it first loads.
  const href = `${ideaHref(IDEA)}&top=${encodeURIComponent(text.top)}&bottom=${encodeURIComponent(text.bottom)}`;
  const field = (key: keyof typeof START, label: string) => (
    <div className="flex items-center gap-2 rounded-xl border border-line bg-panel py-1 pr-1 pl-3 focus-within:border-accent">
      <label htmlFor={`${id}-${key}`} className="w-14 flex-none text-xs font-semibold text-muted">
        {label}
      </label>
      <input
        id={`${id}-${key}`}
        value={text[key]}
        maxLength={140}
        onChange={(e) => setText((t) => ({ ...t, [key]: e.target.value }))}
        className="min-w-0 flex-1 bg-transparent py-2 pr-2 text-base outline-none md:text-sm"
      />
    </div>
  );

  return (
    <div className="relative mx-auto flex w-full max-w-[300px] flex-col gap-4">
      {/* A soft glow behind the post. */}
      <div aria-hidden className="absolute top-[4%] left-1/2 h-[60%] w-[90%] -translate-x-1/2 rounded-full bg-accent/15 blur-3xl" />
      <div className="relative mx-auto w-[60%] sm:w-[78%]">
        <TemplateSample
          fmt="meme"
          idea={IDEA}
          override={text}
          label={`Meme preview: ${text.top} / ${text.bottom}`}
          className="rounded-2xl shadow-[0_24px_60px_rgba(31,29,26,.2)] ring-1 ring-black/5"
        />
      </div>
      <div className="relative flex flex-col gap-2">
        <p className="m-0 text-center text-[13px] text-muted">Try it: type your own meme.</p>
        {field("top", "Top")}
        {field("bottom", "Bottom")}
        <a href={href} className="mt-1 self-center text-sm font-semibold text-accent hover:underline">
          Continue in the editor →
        </a>
      </div>
    </div>
  );
}
