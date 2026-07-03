import { prisma } from "@/lib/prisma";

// Single-household app for now: always operate on the first (and only) family.
export async function getDefaultFamily() {
  const family = await prisma.family.findFirst({
    orderBy: { createdAt: "asc" },
  });

  if (!family) {
    throw new Error(
      "Keine Familie gefunden. Bitte `npm run db:seed` ausführen."
    );
  }

  return family;
}
