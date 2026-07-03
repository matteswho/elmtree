import { WidgetCard } from "@/components/WidgetCard";

function daysUntil(now: Date, target: Date) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  return Math.round((end.getTime() - start.getTime()) / 86400000);
}

function nextOccurrence(now: Date, target: Date, repeatsYearly: boolean) {
  if (!repeatsYearly) return target;
  const next = new Date(target);
  next.setFullYear(now.getFullYear());
  if (daysUntil(now, next) < 0) next.setFullYear(now.getFullYear() + 1);
  return next;
}

export function CountdownWidget({
  now,
  w,
  h,
  boosted,
  countdowns,
  ageHighlights,
}: {
  now: Date;
  w: number;
  h: number;
  boosted: boolean;
  countdowns: {
    id: string;
    title: string;
    targetAt: Date;
    emoji: string | null;
    repeatsYearly: boolean;
  }[];
  ageHighlights: { id: string; label: string }[];
}) {
  const withDays = countdowns
    .map((c) => ({
      ...c,
      occursAt: nextOccurrence(now, c.targetAt, c.repeatsYearly),
    }))
    .map((c) => ({ ...c, days: daysUntil(now, c.occursAt) }))
    .filter((c) => c.days >= 0)
    .sort((a, b) => a.days - b.days);

  return (
    <WidgetCard title="Wie lange noch?" w={w} h={h} boosted={boosted}>
      <div className="space-y-3">
        {withDays.slice(0, boosted ? 4 : 3).map((c) => (
          <div key={c.id} className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2 truncate text-sm">
              <span aria-hidden>{c.emoji ?? "📅"}</span>
              <span className="truncate">{c.title}</span>
            </span>
            <span className="shrink-0 text-sm font-semibold tabular-nums">
              {c.days === 0 ? "heute" : `${c.days} Tage`}
            </span>
          </div>
        ))}

        {ageHighlights.map((a) => (
          <p key={a.id} className="text-sm text-muted">
            {a.label}
          </p>
        ))}

        {withDays.length === 0 && ageHighlights.length === 0 && (
          <p className="text-sm text-muted">Keine Countdowns.</p>
        )}
      </div>
    </WidgetCard>
  );
}
