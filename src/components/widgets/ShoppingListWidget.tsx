"use client";

import { useState } from "react";
import { WidgetCard } from "@/components/WidgetCard";

export interface ShoppingItem {
  id: string;
  label: string;
  done: boolean;
}

export function ShoppingListWidget({
  w,
  h,
  items,
  onAdd,
  onToggle,
  onDelete,
}: {
  w: number;
  h: number;
  items: ShoppingItem[];
  onAdd: (label: string) => void | Promise<void>;
  onToggle: (id: string, done: boolean) => void | Promise<void>;
  onDelete: (id: string) => void | Promise<void>;
}) {
  const [value, setValue] = useState("");

  return (
    <WidgetCard title="Einkaufsliste" w={w} h={h}>
      <ul className="mb-3 space-y-1.5 overflow-y-auto">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={item.done}
              onChange={(e) => onToggle(item.id, e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            <span
              className={
                item.done
                  ? "flex-1 truncate line-through text-muted"
                  : "flex-1 truncate"
              }
            >
              {item.label}
            </span>
            <button
              onClick={() => onDelete(item.id)}
              className="text-muted hover:text-foreground"
              aria-label="Löschen"
            >
              ×
            </button>
          </li>
        ))}
        {items.length === 0 && (
          <p className="text-sm text-muted">Die Liste ist leer.</p>
        )}
      </ul>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!value.trim()) return;
          onAdd(value);
          setValue("");
        }}
        className="mt-auto flex gap-1.5"
      >
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Hinzufügen…"
          className="min-w-0 flex-1 rounded-lg border border-card-border bg-transparent px-2 py-1 text-sm outline-none focus:border-accent"
        />
      </form>
    </WidgetCard>
  );
}
