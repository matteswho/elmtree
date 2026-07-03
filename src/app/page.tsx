"use client";

import { useEffect, useMemo, useState } from "react";
import { getWidgetEmphasis } from "@/lib/emphasis";
import {
  buildMockCountdowns,
  buildMockEvents,
  buildMockMembers,
  buildMockNotes,
  buildMockShoppingItems,
  buildMockWishes,
  newId,
  FAMILY_NAME,
  WIDGET_LAYOUT,
  type CountdownData,
  type EventData,
  type MemberData,
  type NoteData,
  type ShoppingItemData,
  type WishData,
} from "@/lib/mockData";
import { TodayWidget } from "@/components/widgets/TodayWidget";
import { CalendarWidget } from "@/components/widgets/CalendarWidget";
import { CountdownWidget } from "@/components/widgets/CountdownWidget";
import { WishOfMonthWidget } from "@/components/widgets/WishOfMonthWidget";
import { ShoppingListWidget } from "@/components/widgets/ShoppingListWidget";
import { NotesWidget } from "@/components/widgets/NotesWidget";
import { WeatherWidget, getMockWeather } from "@/components/widgets/WeatherWidget";
import { WeekendIdeasWidget } from "@/components/widgets/WeekendIdeasWidget";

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

interface DemoData {
  now: Date;
  members: MemberData[];
  events: EventData[];
  countdowns: CountdownData[];
  wishes: WishData[];
  shoppingItems: ShoppingItemData[];
  notes: NoteData[];
}

function buildInitialData(): DemoData {
  const now = new Date();
  const members = buildMockMembers();
  return {
    now,
    members,
    events: buildMockEvents(now),
    countdowns: buildMockCountdowns(now),
    wishes: buildMockWishes(members),
    shoppingItems: buildMockShoppingItems(),
    notes: buildMockNotes(),
  };
}

export default function DashboardPage() {
  // The static export prerenders this page at build time with a fixed
  // clock. Generating the real data only after mount (rather than via a
  // lazy useState initializer) means that prerendered pass stays an empty
  // shell, so hydration reconciles cleanly and the "real" data arrives as
  // an ordinary post-mount update instead of a hydration mismatch.
  const [data, setData] = useState<DemoData | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with the wall clock, an external system, on mount
    setData(buildInitialData());
    const interval = setInterval(
      () => setData((prev) => (prev ? { ...prev, now: new Date() } : prev)),
      30_000
    );
    return () => clearInterval(interval);
  }, []);

  const now = data?.now ?? null;
  const members = useMemo(() => data?.members ?? [], [data]);
  const events = useMemo(() => data?.events ?? [], [data]);
  const countdowns = useMemo(() => data?.countdowns ?? [], [data]);
  const wishes = data?.wishes ?? [];
  const shoppingItems = data?.shoppingItems ?? [];
  const notes = data?.notes ?? [];

  const setWishes = (updater: (prev: WishData[]) => WishData[]) =>
    setData((prev) => (prev ? { ...prev, wishes: updater(prev.wishes) } : prev));
  const setShoppingItems = (
    updater: (prev: ShoppingItemData[]) => ShoppingItemData[]
  ) =>
    setData((prev) =>
      prev ? { ...prev, shoppingItems: updater(prev.shoppingItems) } : prev
    );
  const setNotes = (updater: (prev: NoteData[]) => NoteData[]) =>
    setData((prev) => (prev ? { ...prev, notes: updater(prev.notes) } : prev));

  const derived = useMemo(() => {
    if (!now) return null;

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

    const upcomingEvents = events
      .filter((e) => e.startsAt.getTime() >= now.getTime() - 3600_000)
      .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());

    const nextEvent = upcomingEvents[0];
    const nextEventMinutesAway = nextEvent
      ? Math.round((nextEvent.startsAt.getTime() - now.getTime()) / 60000)
      : null;

    const ageHighlights = members
      .filter((m) => m.birthday)
      .map((m) => {
        const months = monthsOld(m.birthday!, now);
        const isBirthDay = now.getDate() === m.birthday!.getDate();
        if (months <= 0 || !isBirthDay) return null;
        return { id: m.id, label: `${m.name} ist heute ${months} Monate alt.` };
      })
      .filter((v): v is { id: string; label: string } => v !== null);

    return {
      weekendEventCount,
      nearestCountdownDays,
      nextEventMinutesAway,
      upcomingEvents,
      ageHighlights,
      forecast: getMockWeather(now).forecast,
    };
  }, [now, events, countdowns, members]);

  if (!now || !derived) {
    return (
      <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
        <div className="grid auto-rows-[minmax(150px,auto)] grid-cols-2 gap-4 md:grid-cols-4">
          {WIDGET_LAYOUT.map((w) => (
            <div
              key={w.id}
              className="col-span-1 row-span-1 animate-pulse rounded-3xl border border-card-border bg-card"
            />
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
      <header className="mb-4 px-1">
        <h1 className="text-lg font-semibold tracking-tight text-muted">
          {FAMILY_NAME}
        </h1>
      </header>
      <div className="grid auto-rows-[minmax(150px,auto)] grid-cols-2 gap-4 md:grid-cols-4">
        {WIDGET_LAYOUT.map((widget) => {
          const emphasis = getWidgetEmphasis(widget.type, {
            now,
            nearestCountdownDays: derived.nearestCountdownDays,
            nextEventMinutesAway: derived.nextEventMinutesAway,
            upcomingEventCountThisWeekend: derived.weekendEventCount,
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
                  events={derived.upcomingEvents.slice(0, 5)}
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
                  ageHighlights={derived.ageHighlights}
                />
              );
            case "wish-of-month":
              return (
                <WishOfMonthWidget
                  key={widget.id}
                  w={w}
                  h={h}
                  wishes={wishes}
                  members={members}
                  onAdd={(title, memberId) =>
                    setWishes((prev) => [
                      ...prev,
                      {
                        id: newId("wish"),
                        title,
                        done: false,
                        member: members.find((m) => m.id === memberId) ?? null,
                      },
                    ])
                  }
                  onToggle={(wishId, done) =>
                    setWishes((prev) =>
                      prev.map((wish) =>
                        wish.id === wishId ? { ...wish, done } : wish
                      )
                    )
                  }
                  onDelete={(wishId) =>
                    setWishes((prev) => prev.filter((wish) => wish.id !== wishId))
                  }
                />
              );
            case "shopping-list":
              return (
                <ShoppingListWidget
                  key={widget.id}
                  w={w}
                  h={h}
                  items={shoppingItems}
                  onAdd={(label) =>
                    setShoppingItems((prev) => [
                      ...prev,
                      { id: newId("shopping"), label, done: false },
                    ])
                  }
                  onToggle={(itemId, done) =>
                    setShoppingItems((prev) =>
                      prev.map((item) =>
                        item.id === itemId ? { ...item, done } : item
                      )
                    )
                  }
                  onDelete={(itemId) =>
                    setShoppingItems((prev) =>
                      prev.filter((item) => item.id !== itemId)
                    )
                  }
                />
              );
            case "notes":
              return (
                <NotesWidget
                  key={widget.id}
                  w={w}
                  h={h}
                  notes={notes}
                  onAdd={(text) =>
                    setNotes((prev) => [{ id: newId("note"), text }, ...prev])
                  }
                  onDelete={(noteId) =>
                    setNotes((prev) => prev.filter((note) => note.id !== noteId))
                  }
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
                  forecast={derived.forecast}
                  weekendEventCount={derived.weekendEventCount}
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
