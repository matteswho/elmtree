"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getDefaultFamily } from "@/lib/family";

function refresh() {
  revalidatePath("/");
}

// --- Shopping list ---------------------------------------------------------

export async function addShoppingItem(label: string) {
  const trimmed = label.trim();
  if (!trimmed) return;
  const family = await getDefaultFamily();
  await prisma.shoppingItem.create({
    data: { label: trimmed, familyId: family.id },
  });
  refresh();
}

export async function toggleShoppingItem(id: string, done: boolean) {
  await prisma.shoppingItem.update({ where: { id }, data: { done } });
  refresh();
}

export async function deleteShoppingItem(id: string) {
  await prisma.shoppingItem.delete({ where: { id } });
  refresh();
}

// --- Notes -------------------------------------------------------------

export async function addNote(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return;
  const family = await getDefaultFamily();
  await prisma.note.create({ data: { text: trimmed, familyId: family.id } });
  refresh();
}

export async function deleteNote(id: string) {
  await prisma.note.delete({ where: { id } });
  refresh();
}

// --- Wishes --------------------------------------------------------------

export async function addWish(title: string, month: string, memberId?: string) {
  const trimmed = title.trim();
  if (!trimmed) return;
  const family = await getDefaultFamily();
  await prisma.wish.create({
    data: { title: trimmed, month, memberId: memberId || null, familyId: family.id },
  });
  refresh();
}

export async function toggleWish(id: string, done: boolean) {
  await prisma.wish.update({ where: { id }, data: { done } });
  refresh();
}

export async function deleteWish(id: string) {
  await prisma.wish.delete({ where: { id } });
  refresh();
}

// --- Events ----------------------------------------------------------------

export async function addEvent(input: {
  title: string;
  startsAt: string;
  important?: boolean;
  location?: string;
}) {
  const trimmed = input.title.trim();
  if (!trimmed) return;
  const family = await getDefaultFamily();
  await prisma.event.create({
    data: {
      title: trimmed,
      startsAt: new Date(input.startsAt),
      important: input.important ?? false,
      location: input.location || null,
      familyId: family.id,
    },
  });
  refresh();
}

export async function deleteEvent(id: string) {
  await prisma.event.delete({ where: { id } });
  refresh();
}

// --- Widget layout -----------------------------------------------------

export async function updateWidgetLayout(
  updates: Array<{ id: string; x: number; y: number; w: number; h: number }>
) {
  await Promise.all(
    updates.map((u) =>
      prisma.widgetInstance.update({
        where: { id: u.id },
        data: { x: u.x, y: u.y, w: u.w, h: u.h },
      })
    )
  );
  refresh();
}

export async function setWidgetVisibility(id: string, visible: boolean) {
  await prisma.widgetInstance.update({ where: { id }, data: { visible } });
  refresh();
}
