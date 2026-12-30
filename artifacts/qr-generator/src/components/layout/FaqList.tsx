import { Plus } from "lucide-react";

/** Native disclosure: answers stay in the page for search engines and find-in-page. */
export function FaqList({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className="border-b">
      {items.map((item) => (
        <details key={item.question} className="group border-t">
          <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
            {item.question}
            <Plus className="h-5 w-5 shrink-0 text-primary transition-transform group-open:rotate-45" aria-hidden />
          </summary>
          <p className="max-w-prose pb-6 text-base leading-relaxed text-muted-foreground">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
