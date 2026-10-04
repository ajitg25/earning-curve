"use client";

import { useState } from "react";
import { REASON_META, REASON_OPTIONS } from "@/lib/reasons";
import { amountToThousands, formatAmount, thousandsToAmount } from "@/lib/format";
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
  starting: "text-gray-900",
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

  const displayValue = focused ? raw : thousands === 0 ? "" : formatAmount(thousands);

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

export function TimelineTable({ entries, onChange, onDelete, onAdd }: TimelineTableProps) {
  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-gray-900">Your career timeline</h2>

      {entries.length > 0 && (
        <div className="mb-1 hidden grid-cols-[4rem_1fr_11rem_2rem] gap-3 px-1 text-xs font-medium text-gray-500 sm:grid">
          <span>Year</span>
          <span>Income (in K)</span>
          <span>Reason</span>
          <span />
        </div>
      )}

      <div className="flex flex-col gap-3 sm:gap-2">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="grid grid-cols-[3rem_1fr_1.75rem] items-center gap-x-2 gap-y-2 [grid-template-areas:'year_income_delete'_'reason_reason_reason'] sm:grid-cols-[4rem_1fr_11rem_2rem] sm:gap-3 sm:[grid-template-areas:'year_income_reason_delete']"
          >
            <div className="flex flex-col gap-1 [grid-area:year]">
              <span className="text-xs text-gray-400 sm:hidden">Year</span>
              <input
                type="number"
                aria-label="Year"
                value={entry.year}
                onChange={(e) => onChange(entry.id, { year: Number(e.target.value) })}
                className="w-14 rounded border border-transparent bg-transparent px-1 py-1 text-sm text-gray-900 hover:border-gray-300 focus:border-gray-300 focus:outline-none sm:w-16"
              />
            </div>
            <div className="flex flex-col gap-1 [grid-area:income]">
              <span className="text-xs text-gray-400 sm:hidden">
                Income (in K)
              </span>
              <IncomeInput
                amount={entry.amount}
                onChange={(amount) => onChange(entry.id, { amount })}
              />
            </div>
            <div className="flex flex-col gap-1 [grid-area:reason]">
              <span className="text-xs text-gray-400 sm:hidden">Reason</span>
              <select
                aria-label="Reason"
                value={entry.reason}
                onChange={(e) =>
                  onChange(entry.id, { reason: e.target.value as Reason })
                }
                className={`rounded-lg border border-gray-300 px-2 py-1.5 text-sm font-medium ${REASON_TEXT_COLOR[entry.reason]}`}
              >
                {REASON_OPTIONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {REASON_META[reason].label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              aria-label="Delete entry"
              onClick={() => onDelete(entry.id)}
              className="self-start pt-5 text-gray-400 hover:text-red-500 [grid-area:delete] sm:self-center sm:pt-0"
            >
              🗑
            </button>
          </div>
        ))}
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
