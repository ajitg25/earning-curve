import { biggestJump, Entry, overallMultiple } from "@/lib/stats";

type StatsCalloutsProps = {
  entries: Entry[];
};

export function StatsCallouts({ entries }: StatsCalloutsProps) {
  const multiple = overallMultiple(entries);
  const jump = biggestJump(entries);

  if (multiple === null && jump === null) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-4">
      {multiple !== null && (
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Overall growth</p>
          <p className="text-xl font-semibold text-gray-900">
            Your pay grew {multiple.toFixed(1)}x
          </p>
        </div>
      )}
      {jump !== null && (
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Biggest jump</p>
          <p className="text-xl font-semibold text-gray-900">
            {jump.pctChange > 0 ? "+" : ""}
            {jump.pctChange.toFixed(1)}% in {jump.entry.year}
          </p>
        </div>
      )}
    </div>
  );
}
