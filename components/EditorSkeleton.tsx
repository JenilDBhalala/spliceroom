/**
 * Shown while the editor loads and restores saved work: the editor's own outline (top bar, post,
 * side panel), so the page doesn't jump when it arrives. Server-rendered, no script.
 */
export default function EditorSkeleton() {
  const bar = "rounded-lg bg-raise";
  return (
    <div aria-busy="true" aria-label="Loading the editor" className="fixed inset-0 flex flex-col bg-bg">
      <div className="flex flex-none items-center gap-3 border-b border-line px-4 pt-[max(12px,env(safe-area-inset-top,0px))] pb-3">
        <div className="size-8 rounded-full bg-raise md:size-7" />
        <div className={`${bar} hidden h-7 w-40 md:block`} />
        <div className={`${bar} h-11 flex-1 md:w-64 md:flex-none`} />
        <div className={`${bar} ml-auto hidden h-11 w-28 md:block`} />
        <div className="h-11 w-20 rounded-lg bg-accent/25 md:w-36" />
      </div>
      <div className="grid min-h-0 flex-1 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-h-0 items-center justify-center p-4 md:p-6">
          <div className="aspect-[4/5] max-h-full w-full max-w-[560px] animate-pulse rounded-xl bg-raise" />
        </div>
        <div className="hidden flex-col gap-4 border-l border-line bg-panel p-5 md:flex">
          <div className={`${bar} h-7 w-1/2`} />
          <div className={`${bar} h-16`} />
          <div className={`${bar} h-11`} />
          <div className={`${bar} h-11`} />
          <div className={`${bar} h-24`} />
        </div>
      </div>
      <div className="h-[calc(60px+env(safe-area-inset-bottom,0px))] flex-none border-t border-line md:hidden" />
    </div>
  );
}
