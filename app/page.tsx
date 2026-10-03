"use client";

import { useEffect, useState } from "react";
import { AdditionalIncomeSection } from "@/components/AdditionalIncomeSection";
import { EarningCurveCard } from "@/components/EarningCurveCard";
import { Header } from "@/components/Header";
import { HowItWorks } from "@/components/HowItWorks";
import { TimelineTable } from "@/components/TimelineTable";
import { Entry } from "@/lib/stats";
import { debounce, loadEntries, saveEntries } from "@/lib/storage";

const debouncedSave = debounce(saveEntries, 300);

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`;
}

function defaultEntries(): Entry[] {
  const year = new Date().getFullYear();
  return [{ id: newId(), year, amount: 0, reason: "starting" }];
}

export default function Home() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  useEffect(() => {
    const loaded = loadEntries();
    if (loaded.length > 0) {
      setEntries(loaded);
      setHasGenerated(loaded.some((e) => e.amount > 0));
    } else {
      setEntries(defaultEntries());
    }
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
    <div className="min-h-screen bg-sky-50/40">
      <Header />
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 pb-16 md:grid-cols-[7fr_13fr] md:px-10">
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-4xl font-extrabold leading-tight text-gray-900">
              See how your earnings have grown.
            </h1>
            <p className="mt-3 text-gray-600">
              Visualize your career journey. Keep your salary private — we show relative
              growth, not actual numbers.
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

          <div className="rounded-xl bg-white p-4 shadow-sm">
            <AdditionalIncomeSection />
          </div>

          <button
            type="button"
            onClick={() => setHasGenerated(true)}
            className="w-full rounded-xl bg-emerald-600 py-3 text-center text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Generate my curve →
          </button>
        </div>

        <div>
          {hasGenerated ? (
            <EarningCurveCard entries={entries} />
          ) : (
            <div className="flex h-full min-h-64 items-center justify-center rounded-2xl bg-white p-6 text-center text-sm text-gray-500 shadow-sm">
              Fill in your timeline and click &ldquo;Generate my curve&rdquo; to see it here.
            </div>
          )}
        </div>
      </main>
      <HowItWorks />
    </div>
  );
}
