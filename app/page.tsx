"use client";

import { useEffect, useMemo, useState } from "react";
import { AddEntryButton } from "@/components/AddEntryButton";
import { EntryPrompt } from "@/components/EntryPrompt";
import { SalaryChart } from "@/components/SalaryChart";
import { StatsCallouts } from "@/components/StatsCallouts";
import { Entry } from "@/lib/stats";
import { debounce, loadEntries, saveEntries } from "@/lib/storage";

type EntrySubmission = { year: number; amount: number; label?: string };

const debouncedSave = debounce(saveEntries, 300);

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`;
}

export default function Home() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [projectionGrowthPct, setProjectionGrowthPct] = useState(5);
  const [projectionYears, setProjectionYears] = useState(5);

  useEffect(() => {
    setEntries(loadEntries());
    setHasLoaded(true);
  }, []);

  useEffect(() => {
    if (!hasLoaded) return;
    debouncedSave(entries);
  }, [entries, hasLoaded]);

  const sortedByYear = useMemo(
    () => [...entries].sort((a, b) => a.year - b.year),
    [entries]
  );
  const hasFirstEntry = sortedByYear.length > 0;
  const hasCurrentEntry = sortedByYear.length > 1;

  function addEntry(submission: EntrySubmission) {
    setEntries((prev) => [...prev, { id: newId(), ...submission }]);
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">EarningCurve</h1>
        <p className="text-gray-600">See your growth. Keep your salary private.</p>
      </header>

      {!hasFirstEntry && (
        <EntryPrompt title="What was your first paycheck?" onSubmit={addEntry} />
      )}
      {hasFirstEntry && !hasCurrentEntry && (
        <EntryPrompt title="What do you make now?" onSubmit={addEntry} />
      )}

      <SalaryChart
        entries={entries}
        projectionGrowthPct={projectionGrowthPct}
        projectionYears={projectionYears}
      />

      <StatsCallouts entries={entries} />

      {hasCurrentEntry && (
        <div className="flex flex-wrap items-center gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            Assumed annual growth %
            <input
              type="number"
              value={projectionGrowthPct}
              onChange={(e) => setProjectionGrowthPct(Number(e.target.value))}
              className="w-20 rounded border border-gray-300 px-2 py-1"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            Years to project
            <input
              type="number"
              value={projectionYears}
              onChange={(e) => setProjectionYears(Number(e.target.value))}
              className="w-20 rounded border border-gray-300 px-2 py-1"
            />
          </label>
        </div>
      )}

      {hasCurrentEntry && <AddEntryButton onAdd={addEntry} />}
    </main>
  );
}
