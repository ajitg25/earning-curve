"use client";

import { useEffect, useRef, useState } from "react";
import {
  EarningCurveCard,
  EarningCurveCardHandle,
} from "@/components/EarningCurveCard";
import { TimelineTable } from "@/components/TimelineTable";
import { thousandsToAmount } from "@/lib/format";
import { Entry, overallMultiple } from "@/lib/stats";
import { debounce, loadEntries, saveEntries } from "@/lib/storage";

const debouncedSave = debounce(saveEntries, 300);

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`;
}

function defaultEntries(): Entry[] {
  return [
    { id: newId(), year: 2022, amount: thousandsToAmount(100), reason: "internship" },
    { id: newId(), year: 2024, amount: thousandsToAmount(200), reason: "promotion" },
    { id: newId(), year: 2026, amount: thousandsToAmount(400), reason: "same-company" },
  ];
}

export default function Home() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const cardRef = useRef<EarningCurveCardHandle>(null);
  const canShare = overallMultiple(entries) !== null;

  useEffect(() => {
    const loaded = loadEntries();
    setEntries(loaded.length > 0 ? loaded : defaultEntries());
    setHasLoaded(true);
  }, []);

  useEffect(() => {
    if (!hasLoaded) return;
    debouncedSave(entries);
  }, [entries, hasLoaded]);

  function updateEntry(id: string, patch: Partial<Omit<Entry, "id">>) {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }

  function deleteEntry(id: string) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  function addEntry() {
    setEntries((prev) => {
      const lastYear = prev.length > 0 ? prev[prev.length - 1].year : new Date().getFullYear();
      return [...prev, { id: newId(), year: lastYear + 1, amount: 0, reason: "same-company" }];
    });
  }

  return (
    <>
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 py-8 md:grid-cols-[2fr_3fr] md:px-10">
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-4xl font-extrabold leading-tight text-gray-900">
              See how your earnings have grown.
            </h1>
            <p className="mt-3 text-gray-600">
              Visualize your career journey. Keep your salary private.
              <br />
              We show relative growth, not actual numbers.
            </p>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-white p-4 shadow-sm">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-lg">
              🔒
            </span>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Your data stays on your device.
              </p>
              <p className="text-sm text-gray-500">
                EarningCurve stores no data. It all runs locally in your browser.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-white p-4 shadow-sm">
            <TimelineTable
              entries={entries}
              onChange={updateEntry}
              onDelete={deleteEntry}
              onAdd={addEntry}
            />
          </div>

          {canShare && (
            <button
              type="button"
              onClick={() => cardRef.current?.share()}
              className="flex items-center justify-center gap-2 rounded-xl bg-gray-900 py-3 text-sm font-semibold text-white hover:bg-gray-800"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              Share on X
            </button>
          )}
        </div>

        <div className="h-full">
          <EarningCurveCard ref={cardRef} entries={entries} />
        </div>
      </main>
    </>
  );
}
