"use client";

import { FormEvent, useState } from "react";

type EntrySubmission = { year: number; amount: number; label?: string };

type EntryPromptProps = {
  title: string;
  onSubmit: (entry: EntrySubmission) => void;
};

export function EntryPrompt({ title, onSubmit }: EntryPromptProps) {
  const [year, setYear] = useState("");
  const [amount, setAmount] = useState("");
  const [label, setLabel] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedYear = Number(year);
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedYear) || !Number.isFinite(parsedAmount)) return;
    onSubmit({
      year: parsedYear,
      amount: parsedAmount,
      label: label.trim() || undefined,
    });
    setYear("");
    setAmount("");
    setLabel("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap items-end gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-col">
        <label className="text-sm text-gray-600" htmlFor={`${title}-year`}>
          {title} — Year
        </label>
        <input
          id={`${title}-year`}
          type="number"
          required
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="w-28 rounded border border-gray-300 px-2 py-1"
        />
      </div>
      <div className="flex flex-col">
        <label className="text-sm text-gray-600" htmlFor={`${title}-amount`}>
          Amount
        </label>
        <input
          id={`${title}-amount`}
          type="number"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-32 rounded border border-gray-300 px-2 py-1"
        />
      </div>
      <div className="flex flex-col">
        <label className="text-sm text-gray-600" htmlFor={`${title}-label`}>
          Note (optional)
        </label>
        <input
          id={`${title}-label`}
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="w-40 rounded border border-gray-300 px-2 py-1"
        />
      </div>
      <button
        type="submit"
        className="rounded bg-blue-600 px-4 py-1.5 text-white hover:bg-blue-700"
      >
        Save
      </button>
    </form>
  );
}
