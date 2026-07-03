"use client";

import { useState } from "react";
import { WidgetCard } from "@/components/WidgetCard";

export interface NoteItem {
  id: string;
  text: string;
}

export function NotesWidget({
  w,
  h,
  notes,
  onAdd,
  onDelete,
}: {
  w: number;
  h: number;
  notes: NoteItem[];
  onAdd: (text: string) => void | Promise<void>;
  onDelete: (id: string) => void | Promise<void>;
}) {
  const [value, setValue] = useState("");

  return (
    <WidgetCard title="Notizen" w={w} h={h}>
      <ul className="mb-3 space-y-1.5 overflow-y-auto">
        {notes.map((note) => (
          <li
            key={note.id}
            className="group flex items-start gap-2 text-sm"
          >
            <span className="flex-1">{note.text}</span>
            <button
              onClick={() => onDelete(note.id)}
              className="text-muted opacity-0 transition-opacity group-hover:opacity-100 hover:text-foreground"
              aria-label="Löschen"
            >
              ×
            </button>
          </li>
        ))}
        {notes.length === 0 && (
          <p className="text-sm text-muted">Keine Notizen.</p>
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
          placeholder="Notiz…"
          className="min-w-0 flex-1 rounded-lg border border-card-border bg-transparent px-2 py-1 text-sm outline-none focus:border-accent"
        />
      </form>
    </WidgetCard>
  );
}
