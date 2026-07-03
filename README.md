# Family Dashboard

Ein zentrales Familien-Dashboard: Bento-Grid mit Widgets für Termine,
Countdowns, Wünsche, Einkaufsliste, Notizen, Wetter und Wochenend-Ideen.
Next.js (App Router, Server Actions) + Prisma. Läuft lokal gegen eine
SQLite-Datei und ist ohne Codeänderung auf einer remote libSQL/Turso-
Datenbank (z. B. für Vercel) einsetzbar.

## Lokale Entwicklung

```bash
npm install
npm run db:seed   # legt dev.db an, wendet Migrationen an, füllt Beispieldaten
npm run dev
```

Dashboard läuft dann auf [http://localhost:3000](http://localhost:3000).

`npm run db:seed` kann jederzeit erneut ausgeführt werden, um die
Datenbank auf den Beispielstand zurückzusetzen.

### Datenmodell ändern

```bash
# Schema in prisma/schema.prisma anpassen, dann:
npx prisma migrate dev --name <beschreibung>
```

## Deployment auf Vercel

Die App nutzt `@prisma/adapter-libsql`, der sowohl gegen eine lokale
SQLite-Datei als auch gegen eine remote libSQL-Datenbank (z. B.
[Turso](https://turso.tech)) läuft — auf Vercel ist keine lokale Datei
persistent, daher braucht die Produktion eine remote Datenbank.

1. Turso-Datenbank anlegen (`turso db create family-dashboard`) und
   `turso db show family-dashboard` / `turso db tokens create
   family-dashboard` für URL + Auth-Token verwenden — oder eine andere
   libSQL-kompatible Datenbank.
2. Projekt in Vercel importieren (`vercel link` oder über das Dashboard).
3. Environment-Variablen in Vercel setzen:
   - `DATABASE_URL` = `libsql://<db-name>-<org>.turso.io`
   - `TURSO_AUTH_TOKEN` = das erzeugte Auth-Token
4. Migrationen gegen die remote Datenbank anwenden (einmalig, und bei
   jedem Schema-Update):
   ```bash
   DATABASE_URL="libsql://..." TURSO_AUTH_TOKEN="..." npx prisma migrate deploy
   ```
5. Optional: `DATABASE_URL`/`TURSO_AUTH_TOKEN` auch lokal in `.env`
   setzen und `npm run db:seed` einmal gegen die remote Datenbank laufen
   lassen, um Startdaten zu befüllen.
6. Deploy: `vercel --prod` (oder Git-Push, falls das Vercel-Projekt an
   dieses Repo angebunden ist).

Der Code selbst braucht dafür keine Änderung — nur die Env-Variablen
unterscheiden lokale SQLite-Datei und Produktions-Datenbank.

## Projektstruktur

- `src/app/page.tsx` — Dashboard-Seite (Server Component, lädt Daten
  aus Prisma)
- `src/app/actions.ts` — Server Actions für alle Schreibzugriffe
- `src/components/widgets/` — die einzelnen Bento-Widgets
- `src/lib/emphasis.ts` — Logik, die Widgets je nach Tageszeit/Wochentag/
  Nähe zu Terminen hervorhebt
- `prisma/schema.prisma` — Datenmodell
- `prisma/seed.ts` — Beispieldaten
