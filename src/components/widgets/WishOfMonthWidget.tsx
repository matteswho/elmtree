"use client";

import { useState, useTransition } from "react";
import { WidgetCard } from "@/components/WidgetCard";
import { addWish, deleteWish, toggleWish } from "@/app/actions";

export interface WishItem {
  id: string;
  title: string;
  done: boolean;
  member: { id: string; name: string; color: string } | null;
}

export function WishOfMonthWidget({
  w,
  h,
  month,
  wishes,
  members,
}: {
  w: number;
  h: number;
  month: string;
  wishes: WishItem[];
  members: { id: string; name: string; color: string }[];
}) {
  const [value, setValue] = useState("");
  const [memberId, setMemberId] = useState("");
  const [, startTransition] = useTransition();

  return (
    <WidgetCard title="Wunsch des Monats" w={w} h={h}>
      <ul className="mb-3 space-y-1.5">
        {wishes.map((wish) => (
          <li key={wish.id} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={wish.done}
              onChange={(e) =>
                startTransition(() => toggleWish(wish.id, e.target.checked))
              }
              className="h-4 w-4 accent-accent"
            />
            <span
              className={wish.done ? "flex-1 truncate line-through text-muted" : "flex-1 truncate"}
            >
              {wish.title}
            </span>
            {wish.member && (
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: wish.member.color }}
                title={wish.member.name}
              />
            )}
            <button
              onClick={() => startTransition(() => deleteWish(wish.id))}
              className="text-muted hover:text-foreground"
              aria-label="Löschen"
            >
              ×
            </button>
          </li>
        ))}
        {wishes.length === 0 && (
          <p className="text-sm text-muted">Noch keine Wünsche diesen Monat.</p>
        )}
      </ul>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!value.trim()) return;
          startTransition(() => addWish(value, month, memberId || undefined));
          setValue("");
        }}
        className="mt-auto flex gap-1.5"
      >
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Neuer Wunsch…"
          className="min-w-0 flex-1 rounded-lg border border-card-border bg-transparent px-2 py-1 text-sm outline-none focus:border-accent"
        />
        <select
          value={memberId}
          onChange={(e) => setMemberId(e.target.value)}
          className="rounded-lg border border-card-border bg-transparent px-1 text-sm outline-none"
        >
          <option value="">–</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </form>
    </WidgetCard>
  );
}
