/** Questions that open on tap (no script), and the matching schema.org FAQPage for search engines. */
export default function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="flex flex-col divide-y divide-line rounded-xl border border-line bg-panel">
      {items.map(([q, a]) => (
        <details key={q} className="group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
            {q}
            <span aria-hidden className="text-muted transition-transform group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="m-0 mt-2.5 max-w-[70ch] text-sm leading-relaxed text-muted">{a}</p>
        </details>
      ))}
    </div>
  );
}

export const faqSchema = (items: [string, string][]) => ({
  "@type": "FAQPage",
  mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});
