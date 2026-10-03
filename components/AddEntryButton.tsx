"use client";

import { useState } from "react";
import { EntryPrompt } from "./EntryPrompt";

type EntrySubmission = { year: number; amount: number; label?: string };

type AddEntryButtonProps = {
  onAdd: (entry: EntrySubmission) => void;
};

export function AddEntryButton({ onAdd }: AddEntryButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="rounded border border-dashed border-gray-400 px-4 py-2 text-gray-600 hover:border-blue-500 hover:text-blue-600"
      >
        + Add an entry
      </button>
    );
  }

  return (
    <EntryPrompt
      title="New entry"
      onSubmit={(entry) => {
        onAdd(entry);
        setIsOpen(false);
      }}
    />
  );
}
