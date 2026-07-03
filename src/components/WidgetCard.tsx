import type { ReactNode } from "react";

// Mobile grid only has 2 columns, so anything wider than that must fall
// back to full-width there and only expand on md+ where 4 columns exist.
const SPAN_CLASSES: Record<number, string> = {
  1: "col-span-1",
  2: "col-span-2",
  3: "col-span-2 md:col-span-3",
  4: "col-span-2 md:col-span-4",
};

const ROW_SPAN_CLASSES: Record<number, string> = {
  1: "row-span-1",
  2: "row-span-2",
  3: "row-span-3",
};

export function WidgetCard({
  title,
  icon,
  w,
  h,
  boosted,
  children,
}: {
  title?: string;
  icon?: ReactNode;
  w: number;
  h: number;
  boosted?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      className={[
        SPAN_CLASSES[w] ?? "col-span-1",
        ROW_SPAN_CLASSES[h] ?? "row-span-1",
        "flex flex-col rounded-3xl border border-card-border bg-card p-5",
        "transition-all duration-500 ease-out",
        boosted ? "shadow-lg ring-1 ring-accent/30 scale-[1.01]" : "shadow-sm",
      ].join(" ")}
    >
      {title ? (
        <header className="mb-3 flex items-center gap-2 text-sm font-medium text-muted">
          {icon}
          <span>{title}</span>
        </header>
      ) : null}
      <div className="flex flex-1 flex-col">{children}</div>
    </section>
  );
}
