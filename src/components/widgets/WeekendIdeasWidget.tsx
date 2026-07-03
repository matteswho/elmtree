import { WidgetCard } from "@/components/WidgetCard";
import { shouldSuggestFullDayTrip } from "@/lib/emphasis";
import type { DayForecast } from "@/components/widgets/WeatherWidget";

const OUTDOOR_IDEAS = [
  "Spaziergang im Park",
  "Fahrradtour",
  "Picknick im Grünen",
  "Spielplatz besuchen",
];
const FULL_DAY_IDEAS = ["Zoo- oder Tierparkbesuch", "Tagesausflug ins Grüne", "Wanderung"];
const INDOOR_IDEAS = [
  "Spieleabend",
  "Museum besuchen",
  "Zusammen backen",
  "Kino-Nachmittag",
];

function isRainy(forecast: DayForecast[]) {
  return forecast.some((f) => f.icon.includes("🌧") || f.icon.includes("🌦"));
}

export function WeekendIdeasWidget({
  w,
  h,
  boosted,
  forecast,
  weekendEventCount,
}: {
  w: number;
  h: number;
  boosted: boolean;
  forecast: DayForecast[];
  weekendEventCount: number;
}) {
  const rainy = isRainy(forecast);
  const allowFullDay = shouldSuggestFullDayTrip(weekendEventCount);

  const ideas = rainy
    ? INDOOR_IDEAS
    : allowFullDay
      ? [...FULL_DAY_IDEAS, ...OUTDOOR_IDEAS]
      : OUTDOOR_IDEAS;

  return (
    <WidgetCard title="Wochenend-Ideen" w={w} h={h} boosted={boosted}>
      {!allowFullDay && !rainy && (
        <p className="mb-2 text-xs text-muted">
          Am Wochenende ist schon einiges los — hier sind ein paar kurze Ideen.
        </p>
      )}
      <ul className="space-y-1.5 text-sm">
        {ideas.slice(0, boosted ? 4 : 2).map((idea) => (
          <li key={idea} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            {idea}
          </li>
        ))}
      </ul>
    </WidgetCard>
  );
}
