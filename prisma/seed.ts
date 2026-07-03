import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN,
});
const prisma = new PrismaClient({ adapter });

const DEFAULT_WIDGETS: Array<{
  type: string;
  x: number;
  y: number;
  w: number;
  h: number;
}> = [
  { type: "today", x: 0, y: 0, w: 2, h: 2 },
  { type: "weather", x: 2, y: 0, w: 1, h: 1 },
  { type: "calendar", x: 3, y: 0, w: 1, h: 2 },
  { type: "countdown", x: 2, y: 1, w: 1, h: 1 },
  { type: "wish-of-month", x: 0, y: 2, w: 1, h: 1 },
  { type: "shopping-list", x: 1, y: 2, w: 1, h: 1 },
  { type: "notes", x: 2, y: 2, w: 1, h: 1 },
  { type: "weekend-ideas", x: 3, y: 2, w: 1, h: 1 },
];

async function main() {
  await prisma.wish.deleteMany();
  await prisma.shoppingItem.deleteMany();
  await prisma.note.deleteMany();
  await prisma.countdown.deleteMany();
  await prisma.event.deleteMany();
  await prisma.widgetInstance.deleteMany();
  await prisma.member.deleteMany();
  await prisma.family.deleteMany();

  const family = await prisma.family.create({
    data: { name: "Familie Mustermann" },
  });

  const [anna, ben, enno] = await Promise.all([
    prisma.member.create({
      data: { name: "Anna", familyId: family.id, color: "#f472b6" },
    }),
    prisma.member.create({
      data: { name: "Ben", familyId: family.id, color: "#60a5fa" },
    }),
    prisma.member.create({
      data: { name: "Enno", familyId: family.id, color: "#34d399" },
    }),
  ]);

  // Enno's birthday ~22 months ago, used by the "wie lange noch" widget for age-in-months.
  const ennoBirthday = new Date();
  ennoBirthday.setMonth(ennoBirthday.getMonth() - 22);
  ennoBirthday.setDate(3);
  await prisma.member.update({
    where: { id: enno.id },
    data: { birthday: ennoBirthday },
  });

  await prisma.widgetInstance.createMany({
    data: DEFAULT_WIDGETS.map((w) => ({ ...w, familyId: family.id })),
  });

  const now = new Date();
  const inDays = (days: number, hour = 9) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(hour, 0, 0, 0);
    return d;
  };

  await prisma.event.createMany({
    data: [
      {
        title: "Elternabend Kita",
        startsAt: inDays(0, 18),
        important: true,
        familyId: family.id,
      },
      {
        title: "Zahnarzttermin Anna",
        startsAt: inDays(2, 10),
        important: true,
        familyId: family.id,
      },
      {
        title: "Spieleabend",
        startsAt: inDays(3, 19),
        familyId: family.id,
      },
      {
        title: "Geburtstagsfeier Oma",
        startsAt: inDays(9, 14),
        important: true,
        familyId: family.id,
      },
    ],
  });

  const vacation = new Date(now);
  vacation.setDate(vacation.getDate() + 21);

  await prisma.countdown.createMany({
    data: [
      {
        title: "Sommerurlaub",
        targetAt: vacation,
        emoji: "🏖️",
        kind: "vacation",
        familyId: family.id,
      },
      {
        title: "Bens Geburtstag",
        targetAt: new Date(now.getFullYear(), 10, 12),
        emoji: "🎂",
        kind: "birthday",
        repeatsYearly: true,
        familyId: family.id,
      },
      {
        title: "Weihnachten",
        targetAt: new Date(now.getFullYear(), 11, 24),
        emoji: "🎄",
        kind: "holiday",
        repeatsYearly: true,
        familyId: family.id,
      },
    ],
  });

  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  await prisma.wish.createMany({
    data: [
      { title: "Zoo besuchen", month, memberId: anna.id, familyId: family.id },
      { title: "Neues Restaurant ausprobieren", month, memberId: ben.id, familyId: family.id },
      { title: "Eis essen", month, memberId: enno.id, familyId: family.id },
    ],
  });

  await prisma.shoppingItem.createMany({
    data: [
      { label: "Milch", familyId: family.id },
      { label: "Windeln", familyId: family.id },
      { label: "Bananen", familyId: family.id },
    ],
  });

  await prisma.note.createMany({
    data: [
      { text: "Schlüssel für Nachbarn bei Oma abholen", familyId: family.id },
      { text: "Enno braucht neue Gummistiefel", familyId: family.id },
    ],
  });

  console.log(`Seeded family ${family.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
