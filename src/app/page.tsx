import { prisma } from "@/lib/prisma";
import { getDefaultFamily } from "@/lib/family";
import { getWidgetEmphasis } from "@/lib/emphasis";
import { addWish, toggleWish, deleteWish } from "@/app/actions";
import {
  addShoppingItem,
  toggleShoppingItem,
  deleteShoppingItem,
} from "@/app/actions";
import { addNote, deleteNote } from "@/app/actions";
import { TodayWidget } from "@/components/widgets/TodayWidget";
import { CalendarWidget } from "@/components/widgets/CalendarWidget";
import { CountdownWidget } from "@/components/widgets/CountdownWidget";
import { WishOfMonthWidget } from "@/components/widgets/WishOfMonthWidget";
import { ShoppingListWidget } from "@/components/widgets/ShoppingListWidget";
import { NotesWidget } from "@/components/widgets/NotesWidget";
import { WeatherWidget, getMockWeather } from "@/components/widgets/WeatherWidget";
import { WeekendIdeasWidget } from "@/components/widgets/WeekendIdeasWidget";

export const dynamic = "force-dynamic";

function monthsOld(birthday: Date, now: Date) {
  return (
    (now.getFullYear() - birthday.getFullYear()) * 12 +
    (now.getMonth() - birthday.getMonth()) -
    (now.getDate() < birthday.getDate() ? 1 : 0)
  );
}

function upcomingWeekendRange(now: Date) {
  const day = now.getDay();
  const daysUntilSaturday = (6 - day + 7) % 7;
  const start = new Date(now);
  start.setDate(start.getDate() + daysUntilSaturday);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  return { start, end };
}

export default async function DashboardPage() {
  const now = new Date();
  const family = await getDefaultFamily();

  const [widgets, events, countdowns, members, shoppingItems, notes] =
    await Promise.all([
      prisma.widgetInstance.findMany({
        where: { familyId: family.id, visible: true },
        orderBy: [{ y: "asc" }, { x: "asc" }],
      }),
      prisma.event.findMany({
        where: {
          familyId: family.id,
          startsAt: { gte: new Date(now.getTime() - 3600_000) },
        },
        orderBy: { startsAt: "asc" },
        take: 10,
      }),
      prisma.countdown.findMany({ where: { familyId: family.id } }),
      prisma.member.findMany({ where: { familyId: family.id } }),
      prisma.shoppingItem.findMany({
        where: { familyId: family.id },
        orderBy: { createdAt: "asc" },
      }),
      prisma.note.findMany({
        where: { familyId: family.id },
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const wishesRaw = await prisma.wish.findMany({
    where: { familyId: family.id, month },
    include: { member: true },
    orderBy: { createdAt: "asc" },
  });

  // Bound server actions: the widgets below only know about a generic
  // onAdd/onToggle/onDelete shape, these closures fill in the fixed
  // arguments (like the current month) that the page already knows.
  async function addWishThisMonth(title: string, memberId?: string) {
    "use server";
    await addWish(title, month, memberId);
  }

  const { start: weekendStart, end: weekendEnd } = upcomingWeekendRange(now);
  const weekendEventCount = events.filter(
    (e) => e.startsAt >= weekendStart && e.startsAt < weekendEnd
  ).length;

  const nearestCountdownDays = countdowns.length
    ? Math.min(
        ...countdowns.map((c) =>
          Math.round((c.targetAt.getTime() - now.getTime()) / 86400000)
        )
      )
    : null;

  const nextEvent = events[0];
  const nextEventMinutesAway = nextEvent
    ? Math.round((nextEvent.startsAt.getTime() - now.getTime()) / 60000)
    : null;

  const { forecast } = getMockWeather(now);

  const ageHighlights = members
    .filter((m) => m.birthday)
    .map((m) => {
      const months = monthsOld(m.birthday!, now);
      const isBirthDay = now.getDate() === m.birthday!.getDate();
      if (months <= 0 || !isBirthDay) return null;
      return { id: m.id, label: `${m.name} ist heute ${months} Monate alt.` };
    })
    .filter((v): v is { id: string; label: string } => v !== null);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
      <header className="mb-4 px-1">
        <h1 className="text-lg font-semibold tracking-tight text-muted">
          {family.name}
        </h1>
      </header>
      <div className="grid auto-rows-[minmax(150px,auto)] grid-cols-2 gap-4 md:grid-cols-4">
        {widgets.map((widget) => {
          const emphasis = getWidgetEmphasis(widget.type, {
            now,
            nearestCountdownDays,
            nextEventMinutesAway,
            upcomingEventCountThisWeekend: weekendEventCount,
          });
          const boosted = emphasis === "boosted";
          const w = boosted ? Math.min(widget.w + 1, 4) : widget.w;
          const h = widget.h;

          switch (widget.type) {
            case "today":
              return (
                <TodayWidget
                  key={widget.id}
                  now={now}
                  w={w}
                  h={h}
                  boosted={boosted}
                  topEvents={events.filter(
                    (e) =>
                      e.important &&
                      e.startsAt.toDateString() === now.toDateString()
                  )}
                  noteCount={notes.length}
                />
              );
            case "calendar":
              return (
                <CalendarWidget
                  key={widget.id}
                  now={now}
                  w={w}
                  h={h}
                  boosted={boosted}
                  events={events.slice(0, 5)}
                />
              );
            case "countdown":
              return (
                <CountdownWidget
                  key={widget.id}
                  now={now}
                  w={w}
                  h={h}
                  boosted={boosted}
                  countdowns={countdowns}
                  ageHighlights={ageHighlights}
                />
              );
            case "wish-of-month":
              return (
                <WishOfMonthWidget
                  key={widget.id}
                  w={w}
                  h={h}
                  wishes={wishesRaw}
                  members={members}
                  onAdd={addWishThisMonth}
                  onToggle={toggleWish}
                  onDelete={deleteWish}
                />
              );
            case "shopping-list":
              return (
                <ShoppingListWidget
                  key={widget.id}
                  w={w}
                  h={h}
                  items={shoppingItems}
                  onAdd={addShoppingItem}
                  onToggle={toggleShoppingItem}
                  onDelete={deleteShoppingItem}
                />
              );
            case "notes":
              return (
                <NotesWidget
                  key={widget.id}
                  w={w}
                  h={h}
                  notes={notes}
                  onAdd={addNote}
                  onDelete={deleteNote}
                />
              );
            case "weather":
              return <WeatherWidget key={widget.id} w={w} h={h} now={now} />;
            case "weekend-ideas":
              return (
                <WeekendIdeasWidget
                  key={widget.id}
                  w={w}
                  h={h}
                  boosted={boosted}
                  forecast={forecast}
                  weekendEventCount={weekendEventCount}
                />
              );
            default:
              return null;
          }
        })}
      </div>
    </main>
  );
}
