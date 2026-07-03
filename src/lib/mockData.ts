// Static-demo data source, mirroring prisma/seed.ts but generated purely
// client-side (no database) so the dashboard can run as a static export.

export interface MemberData {
  id: string;
  name: string;
  color: string;
  birthday: Date | null;
}

export interface EventData {
  id: string;
  title: string;
  startsAt: Date;
  important: boolean;
}

export interface CountdownData {
  id: string;
  title: string;
  targetAt: Date;
  emoji: string | null;
  repeatsYearly: boolean;
}

export interface WishData {
  id: string;
  title: string;
  done: boolean;
  member: { id: string; name: string; color: string } | null;
}

export interface ShoppingItemData {
  id: string;
  label: string;
  done: boolean;
}

export interface NoteData {
  id: string;
  text: string;
}

export interface WidgetLayoutData {
  id: string;
  type: string;
  w: number;
  h: number;
}

export const WIDGET_LAYOUT: WidgetLayoutData[] = [
  { id: "today", type: "today", w: 2, h: 2 },
  { id: "weather", type: "weather", w: 1, h: 1 },
  { id: "calendar", type: "calendar", w: 1, h: 2 },
  { id: "countdown", type: "countdown", w: 1, h: 1 },
  { id: "wish-of-month", type: "wish-of-month", w: 1, h: 1 },
  { id: "shopping-list", type: "shopping-list", w: 1, h: 1 },
  { id: "notes", type: "notes", w: 1, h: 1 },
  { id: "weekend-ideas", type: "weekend-ideas", w: 1, h: 1 },
];

export const FAMILY_NAME = "Familie Mustermann (Demo)";

function inDays(now: Date, days: number, hour = 9) {
  const d = new Date(now);
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
}

let idCounter = 0;
function id(prefix: string) {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

export function buildMockMembers(): MemberData[] {
  const ennoBirthday = new Date();
  ennoBirthday.setMonth(ennoBirthday.getMonth() - 22);
  ennoBirthday.setDate(ennoBirthday.getDate());

  return [
    { id: id("member"), name: "Anna", color: "#f472b6", birthday: null },
    { id: id("member"), name: "Ben", color: "#60a5fa", birthday: null },
    { id: id("member"), name: "Enno", color: "#34d399", birthday: ennoBirthday },
  ];
}

export function buildMockEvents(now: Date): EventData[] {
  return [
    { id: id("event"), title: "Elternabend Kita", startsAt: inDays(now, 0, 18), important: true },
    { id: id("event"), title: "Zahnarzttermin Anna", startsAt: inDays(now, 2, 10), important: true },
    { id: id("event"), title: "Spieleabend", startsAt: inDays(now, 3, 19), important: false },
    { id: id("event"), title: "Geburtstagsfeier Oma", startsAt: inDays(now, 9, 14), important: true },
  ];
}

export function buildMockCountdowns(now: Date): CountdownData[] {
  const vacation = new Date(now);
  vacation.setDate(vacation.getDate() + 21);

  return [
    { id: id("countdown"), title: "Sommerurlaub", targetAt: vacation, emoji: "🏖️", repeatsYearly: false },
    {
      id: id("countdown"),
      title: "Bens Geburtstag",
      targetAt: new Date(now.getFullYear(), 10, 12),
      emoji: "🎂",
      repeatsYearly: true,
    },
    {
      id: id("countdown"),
      title: "Weihnachten",
      targetAt: new Date(now.getFullYear(), 11, 24),
      emoji: "🎄",
      repeatsYearly: true,
    },
  ];
}

export function buildMockWishes(members: MemberData[]): WishData[] {
  const [anna, ben, enno] = members;
  return [
    { id: id("wish"), title: "Zoo besuchen", done: false, member: anna },
    { id: id("wish"), title: "Neues Restaurant ausprobieren", done: false, member: ben },
    { id: id("wish"), title: "Eis essen", done: false, member: enno },
  ];
}

export function buildMockShoppingItems(): ShoppingItemData[] {
  return [
    { id: id("shopping"), label: "Milch", done: false },
    { id: id("shopping"), label: "Windeln", done: false },
    { id: id("shopping"), label: "Bananen", done: false },
  ];
}

export function buildMockNotes(): NoteData[] {
  return [
    { id: id("note"), text: "Schlüssel für Nachbarn bei Oma abholen" },
    { id: id("note"), text: "Enno braucht neue Gummistiefel" },
  ];
}

export function newId(prefix: string) {
  return id(prefix);
}
