import { WidgetCard } from "@/components/WidgetCard";

const WEEKDAYS = [
  "Sonntag",
  "Montag",
  "Dienstag",
  "Mittwoch",
  "Donnerstag",
  "Freitag",
  "Samstag",
];
const MONTHS = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

export function TodayWidget({
  now,
  w,
  h,
  boosted,
  topEvents,
  noteCount,
}: {
  now: Date;
  w: number;
  h: number;
  boosted: boolean;
  topEvents: { id: string; title: string; startsAt: Date }[];
  noteCount: number;
}) {
  const time = now.toLocaleTimeString("de-DE", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <WidgetCard w={w} h={h} boosted={boosted}>
      <div className="flex flex-1 flex-col justify-between">
        <div>
          <p className="text-sm font-medium text-muted">
            {WEEKDAYS[now.getDay()]}
          </p>
          <p className="text-3xl font-semibold leading-tight">
            {now.getDate()}. {MONTHS[now.getMonth()]}
          </p>
          <p className="mt-1 text-5xl font-light tabular-nums tracking-tight">
            {time}
          </p>
        </div>

        {(topEvents.length > 0 || noteCount > 0) && (
          <div className="mt-4 space-y-1.5">
            {topEvents.map((e) => (
              <div key={e.id} className="flex items-center gap-2 text-sm">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span className="tabular-nums text-muted">
                  {e.startsAt.toLocaleTimeString("de-DE", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span className="truncate">{e.title}</span>
              </div>
            ))}
            {noteCount > 0 && (
              <p className="text-xs text-muted">
                {noteCount} Erinnerung{noteCount === 1 ? "" : "en"}
              </p>
            )}
          </div>
        )}
      </div>
    </WidgetCard>
  );
}
