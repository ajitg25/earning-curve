"use client";

import { useEffect, useRef, useState } from "react";
import { REASON_META, REASON_OPTIONS } from "@/lib/reasons";
import {
  amountToThousands,
  formatAmount,
  thousandsToAmount,
} from "@/lib/format";
import { Entry, Reason } from "@/lib/stats";

type TimelineTableProps = {
  entries: Entry[];
  onChange: (id: string, patch: Partial<Omit<Entry, "id">>) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
};

function parseAmount(raw: string): number {
  const digitsOnly = raw.replace(/[^0-9]/g, "");
  return digitsOnly === "" ? 0 : Number(digitsOnly);
}

const REASON_TEXT_COLOR: Record<Reason, string> = {
  internship: "text-pink-600",
  "full-time": "text-red-700",
  "same-company": "text-gray-900",
  promotion: "text-emerald-700",
  "switched-company": "text-violet-700",
  "additional-income": "text-sky-700",
};

type IncomeInputProps = {
  amount: number;
  onChange: (amount: number) => void;
};

function IncomeInput({ amount, onChange }: IncomeInputProps) {
  const [focused, setFocused] = useState(false);
  const thousands = amountToThousands(amount);
  const [raw, setRaw] = useState(thousands === 0 ? "" : String(thousands));

  const displayValue = focused
    ? raw
    : thousands === 0
      ? ""
      : formatAmount(thousands);

  return (
    <div className="flex items-center rounded-lg border border-gray-300 pr-2 focus-within:border-gray-400">
      <input
        type="text"
        inputMode="numeric"
        aria-label="Income"
        placeholder="e.g. 600"
        value={displayValue}
        onFocus={() => {
          setFocused(true);
          setRaw(thousands === 0 ? "" : String(thousands));
        }}
        onChange={(e) => {
          const digits = e.target.value.replace(/[^0-9]/g, "");
          setRaw(digits);
          onChange(thousandsToAmount(parseAmount(digits)));
        }}
        onBlur={() => setFocused(false)}
        className="w-full rounded-lg border-none px-3 py-1.5 text-sm text-gray-900 focus:outline-none"
      />
      <span className="text-sm text-gray-400">k</span>
    </div>
  );
}

type YearSelectProps = {
  value: number;
  min?: number;
  onChange: (year: number) => void;
};

function YearSelect({ value, min, onChange }: YearSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const currentYear = new Date().getFullYear();
  const lowerBound = Math.min(min ?? currentYear - 30, value);
  const upperBound = Math.max(currentYear, min ?? currentYear);
  const years: number[] = [];
  for (let y = lowerBound; y <= upperBound; y++) years.push(y);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Year"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className="flex w-full items-center justify-between gap-0.5 rounded border border-transparent bg-transparent px-1 py-1 text-sm text-gray-900 hover:border-gray-300"
      >
        <span>{value}</span>
        <svg
          width="10"
          height="10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0 text-gray-400"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute left-0 z-20 mt-1 max-h-56 w-20 overflow-y-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
        >
          {years.map((year) => (
            <li key={year} role="option" aria-selected={year === value}>
              <button
                type="button"
                onClick={() => {
                  onChange(year);
                  setOpen(false);
                }}
                className="block w-full px-3 py-1.5 text-left text-sm text-gray-900 hover:bg-gray-50"
              >
                {year}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type ReasonSelectProps = {
  value: Reason;
  onChange: (reason: Reason) => void;
};

function ReasonSelect({ value, onChange }: ReasonSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Reason"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className={`flex w-full items-center justify-between gap-1 overflow-hidden rounded-lg border border-gray-300 px-2 py-1.5 text-sm font-medium ${REASON_TEXT_COLOR[value]}`}
      >
        <span className="truncate">{REASON_META[value].label}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0 text-gray-400"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
        >
          {REASON_OPTIONS.map((reason) => (
            <li key={reason} role="option" aria-selected={reason === value}>
              <button
                type="button"
                onClick={() => {
                  onChange(reason);
                  setOpen(false);
                }}
                className={`block w-full px-3 py-2 text-left text-sm font-medium hover:bg-gray-50 ${REASON_TEXT_COLOR[reason]}`}
              >
                {REASON_META[reason].label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function TimelineTable({
  entries,
  onChange,
  onDelete,
  onAdd,
}: TimelineTableProps) {
  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-gray-900">
        Your career timeline
      </h2>

      {entries.length > 0 && (
        <div className="mb-1 grid grid-cols-[minmax(2.75rem,3.25rem)_minmax(4.5rem,1fr)_minmax(5.5rem,7.5rem)_1.25rem] gap-1.5 px-1 text-xs font-medium text-gray-500 sm:grid-cols-[4rem_1fr_11rem_2rem] sm:gap-3">
          <span>Year</span>
          <span>Income (in K)</span>
          <span>Reason</span>
          <span />
        </div>
      )}

      <div className="flex flex-col gap-2">
        {entries.map((entry, index) => {
          const minYear = index > 0 ? entries[index - 1].year : undefined;
          return (
            <div
              key={entry.id}
              className="grid grid-cols-[minmax(2.75rem,3.25rem)_minmax(4.5rem,1fr)_minmax(5.5rem,7.5rem)_1.25rem] items-center gap-1.5 sm:grid-cols-[4rem_1fr_11rem_2rem] sm:gap-3"
            >
              <YearSelect
                value={entry.year}
                min={minYear}
                onChange={(year) => onChange(entry.id, { year })}
              />
              <IncomeInput
                amount={entry.amount}
                onChange={(amount) => onChange(entry.id, { amount })}
              />
              <ReasonSelect
                value={entry.reason}
                onChange={(reason) => onChange(entry.id, { reason })}
              />
              <button
                type="button"
                aria-label="Delete entry"
                onClick={() => onDelete(entry.id)}
                className="text-gray-400 hover:text-red-500"
              >
                🗑
              </button>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onAdd}
        className="mt-3 w-full rounded-lg border border-dashed border-gray-300 py-2 text-sm font-medium text-gray-600 hover:border-emerald-400 hover:text-emerald-600"
      >
        + Add another year
      </button>
    </div>
  );
}
