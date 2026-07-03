import { WidgetCard } from "@/components/WidgetCard";

// Placeholder weather source. Swap the body of this function for a real API
// call later — everything downstream already speaks this shape.
export interface DayForecast {
  label: string;
  icon: string;
  high: number;
  low: number;
}

export function getMockWeather(now: Date): {
  current: { icon: string; temp: number; description: string };
  forecast: DayForecast[];
} {
  const dayOfYear = Math.floor(
    (now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000
  );
  const icons = ["☀️", "⛅", "🌤️", "🌧️", "☀️", "🌦️", "⛅"];
  const icon = icons[dayOfYear % icons.length];

  return {
    current: { icon, temp: 21, description: "Freundlich" },
    forecast: [0, 1, 2].map((offset) => {
      const d = new Date(now);
      d.setDate(d.getDate() + offset + 1);
      return {
        label: d.toLocaleDateString("de-DE", { weekday: "short" }),
        icon: icons[(dayOfYear + offset + 1) % icons.length],
        high: 22 - offset,
        low: 14 - offset,
      };
    }),
  };
}

export function WeatherWidget({
  w,
  h,
  now,
}: {
  w: number;
  h: number;
  now: Date;
}) {
  const { current, forecast } = getMockWeather(now);

  return (
    <WidgetCard w={w} h={h}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-3xl">{current.icon}</p>
          <p className="text-2xl font-semibold">{current.temp}°</p>
          <p className="text-xs text-muted">{current.description}</p>
        </div>
        {h > 1 && (
          <div className="flex flex-col gap-1 text-right text-xs text-muted">
            {forecast.map((f) => (
              <div key={f.label} className="flex items-center justify-end gap-1.5">
                <span>{f.label}</span>
                <span>{f.icon}</span>
                <span className="tabular-nums">
                  {f.high}°/{f.low}°
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </WidgetCard>
  );
}
