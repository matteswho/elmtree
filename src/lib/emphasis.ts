// Central place that decides how prominent each widget should feel right now.
// Keeps the "living but calm" behaviour in one spot instead of scattered
// throughout every widget component.

export type EmphasisLevel = "normal" | "boosted";

export interface EmphasisContext {
  now: Date;
  nearestCountdownDays: number | null;
  nextEventMinutesAway: number | null;
  upcomingEventCountThisWeekend: number;
}

const MORNING_START_HOUR = 6;
const MORNING_END_HOUR = 10;

function isWeekday(now: Date, day: number) {
  return now.getDay() === day;
}

export function getWidgetEmphasis(
  type: string,
  ctx: EmphasisContext
): EmphasisLevel {
  const hour = ctx.now.getHours();
  const isMorning = hour >= MORNING_START_HOUR && hour < MORNING_END_HOUR;
  const isThuOrFri = isWeekday(ctx.now, 4) || isWeekday(ctx.now, 5);

  switch (type) {
    case "today":
    case "calendar":
      return isMorning ? "boosted" : "normal";

    case "countdown":
      return ctx.nearestCountdownDays !== null && ctx.nearestCountdownDays <= 7
        ? "boosted"
        : "normal";

    case "weekend-ideas":
      return isThuOrFri ? "boosted" : "normal";

    default:
      return "normal";
  }
}

// A single upcoming event can be highlighted (not just its widget) when
// it's coming up soon.
export function isEventSoon(minutesAway: number | null) {
  return minutesAway !== null && minutesAway >= 0 && minutesAway <= 120;
}

// Weekend-ideas widget should not suggest full-day trips once the
// weekend calendar is already packed.
export function shouldSuggestFullDayTrip(upcomingEventCountThisWeekend: number) {
  return upcomingEventCountThisWeekend < 2;
}
