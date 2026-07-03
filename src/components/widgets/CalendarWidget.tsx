import { WidgetCard } from "@/components/WidgetCard";
import { isEventSoon } from "@/lib/emphasis";

const WEEKDAYS_SHORT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

export function CalendarWidget({
  now,
  w,
  h,
  boosted,
  events,
}: {
  now: Date;
  w: number;
  h: number;
  boosted: boolean;
  events: { id: string; title: string; startsAt: Date; important: boolean }[];
}) {
  return (
    <WidgetCard title="Termine" w={w} h={h} boosted={boosted}>
      {events.length === 0 ? (
        <p className="text-sm text-muted">Keine anstehenden Termine.</p>
      ) : (
        <ul className="space-y-2.5">
          {events.map((e) => {
            const minutesAway = Math.round(
              (e.startsAt.getTime() - now.getTime()) / 60000
            );
            const soon = isEventSoon(minutesAway);
            const sameDay = e.startsAt.toDateString() === now.toDateString();

            return (
              <li
                key={e.id}
                className={[
                  "flex items-start gap-3 rounded-xl px-2 py-1.5 -mx-2 transition-colors",
                  soon ? "bg-accent/10" : "",
                ].join(" ")}
              >
                <div className="flex w-11 shrink-0 flex-col items-center text-xs text-muted">
                  <span>{WEEKDAYS_SHORT[e.startsAt.getDay()]}</span>
                  <span className="font-medium text-foreground">
                    {e.startsAt.getDate()}.{e.startsAt.getMonth() + 1}.
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className={[
                      "truncate text-sm",
                      e.important ? "font-semibold" : "",
                    ].join(" ")}
                  >
                    {e.title}
                  </p>
                  <p className="text-xs text-muted">
                    {sameDay
                      ? e.startsAt.toLocaleTimeString("de-DE", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : ""}
                    {soon ? " · gleich" : ""}
                  </p>
                </div>
                {e.important && (
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </WidgetCard>
  );
}
