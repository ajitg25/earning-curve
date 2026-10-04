"use client";

import { toPng } from "html-to-image";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { REASON_META } from "@/lib/reasons";
import { buildShareText, buildShareUrl } from "@/lib/share";
import {
  buildRelativeChartData,
  countByReason,
  Entry,
  overallMultiple,
  sortByYear,
} from "@/lib/stats";

type EarningCurveCardProps = {
  entries: Entry[];
};

export type EarningCurveCardHandle = {
  share: () => Promise<void>;
};

const BADGE_LABEL: Record<string, string> = {
  internship: "Internship",
  "full-time": "Full-Time",
  promotion: "Promotion",
  "switched-company": "Switched company",
  "additional-income": "Additional income",
};

function useIsMobile(breakpointPx = 640): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(`(max-width: ${breakpointPx - 1}px)`);
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [breakpointPx]);

  return isMobile;
}

function AnnotatedDot(props: {
  cx?: number;
  cy?: number;
  payload?: { reason: string };
  compact?: boolean;
}) {
  const { cx, cy, payload, compact } = props;
  if (cx === undefined || cy === undefined || !payload) return null;

  const showBadge = payload.reason !== "same-company";
  const icon = REASON_META[payload.reason as keyof typeof REASON_META]?.icon;
  const label = BADGE_LABEL[payload.reason];

  const badgeWidth = compact ? 70 : 100;
  const badgeOffsetY = compact ? 24 : 34;
  const fontSize = compact ? 9 : 11;

  return (
    <g>
      {showBadge && label && (
        <g transform={`translate(${cx}, ${cy - badgeOffsetY})`}>
          <rect
            x={-badgeWidth / 2}
            y={-14}
            width={badgeWidth}
            height={22}
            rx={11}
            fill="white"
            stroke="#e5e7eb"
          />
          <text x={0} y={1} textAnchor="middle" fontSize={fontSize} fill="#374151">
            {icon} {label}
          </text>
          <line x1={0} y1={8} x2={0} y2={18} stroke="#d1d5db" strokeWidth={1} />
        </g>
      )}
      <circle
        cx={cx}
        cy={cy}
        r={4}
        fill="#059669"
        stroke="white"
        strokeWidth={2}
      />
    </g>
  );
}

export const EarningCurveCard = forwardRef<
  EarningCurveCardHandle,
  EarningCurveCardProps
>(function EarningCurveCard({ entries }, ref) {
  const captureRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const currentYear = new Date().getFullYear();

  const sorted = entries.length > 0 ? sortByYear(entries) : [];
  const firstAmount = sorted.length > 0 ? sorted[0].amount : 0;

  const pastEntries = sorted.filter((e) => e.year <= currentYear);
  const futureEntries = sorted.filter((e) => e.year > currentYear);

  const firstYear =
    pastEntries.length > 0
      ? pastEntries[0].year
      : sorted.length > 0
        ? sorted[0].year
        : null;

  // Overall growth is deliberately scoped to entries up to the current
  // year -- future/projected entries get their own "Projected growth"
  // figure instead of inflating the headline number.
  const multiple = firstAmount > 0 ? overallMultiple(pastEntries) : null;

  const lastPastEntry = pastEntries[pastEntries.length - 1];
  const lastFutureEntry = futureEntries[futureEntries.length - 1];
  const projectedMultiple =
    lastPastEntry && lastFutureEntry
      ? overallMultiple([lastPastEntry, lastFutureEntry])
      : null;

  async function generateCardImage(): Promise<string> {
    const node = captureRef.current;
    if (!node) throw new Error("Card not ready to capture yet");
    const PADDING = 32;
    return toPng(node, {
      pixelRatio: 2,
      backgroundColor: "#ffffff",
      width: node.offsetWidth + PADDING * 2,
      height: node.offsetHeight + PADDING * 2,
      style: { padding: `${PADDING}px`, boxSizing: "content-box" },
    });
  }

  function downloadDataUrl(dataUrl: string) {
    const link = document.createElement("a");
    link.download = "earningcurve.png";
    link.href = dataUrl;
    link.click();
  }

  async function handleDownload() {
    if (!captureRef.current) return;
    downloadDataUrl(await generateCardImage());
  }

  async function handleShare() {
    if (!captureRef.current || multiple === null || firstYear === null) return;
    const dataUrl = await generateCardImage();
    const shareText = buildShareText(multiple, firstYear);

    const canShareFiles =
      typeof navigator !== "undefined" &&
      "canShare" in navigator &&
      typeof navigator.canShare === "function";

    if (canShareFiles) {
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], "earningcurve.png", { type: "image/png" });
      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], text: shareText });
          return;
        } catch {
          // User cancelled the native share sheet, or sharing failed --
          // fall through to the download + X-compose fallback below.
        }
      }
    }

    // Desktop fallback: X's web composer has no way to accept a
    // pre-attached image via URL, so download the card and open the
    // pre-filled tweet -- the user attaches the already-downloaded file.
    downloadDataUrl(dataUrl);
    window.open(buildShareUrl(multiple, firstYear), "_blank", "noopener,noreferrer");
  }

  useImperativeHandle(ref, () => ({ share: handleShare }));

  if (entries.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900">Your EarningCurve</h2>
        <p className="mt-2 text-sm text-gray-500">
          Add your career timeline on the left to see your curve.
        </p>
      </div>
    );
  }

  if (firstAmount <= 0) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900">Your EarningCurve</h2>
        <p className="mt-2 text-sm text-gray-500">
          Enter a non-zero first income to see relative growth.
        </p>
      </div>
    );
  }

  const relativeData = buildRelativeChartData(entries);
  const data = relativeData.map((point, i) => {
    const isFuture = point.year > currentYear;
    const bridgesIntoFuture =
      !isFuture &&
      i + 1 < relativeData.length &&
      relativeData[i + 1].year > currentYear;
    return {
      year: point.year,
      reason: point.reason,
      actual: isFuture ? undefined : point.multiple,
      projected: isFuture || bridgesIntoFuture ? point.multiple : undefined,
    };
  });
  const promotionCount = countByReason(entries, "promotion");
  const switchCount = countByReason(entries, "switched-company");
  const additionalIncomeCount = countByReason(entries, "additional-income");

  return (
    <div className="flex h-full flex-col rounded-2xl bg-white p-4 shadow-sm sm:p-6">
      <div ref={captureRef} className="flex flex-col bg-white">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Your EarningCurve
            </h2>
            {multiple !== null && (
              <p className="mt-1 text-sm text-gray-600">
                Your earnings have grown{" "}
                <span className="font-semibold text-emerald-600">
                  {multiple.toFixed(1)}x
                </span>{" "}
                since {firstYear}.
              </p>
            )}
          </div>
          {multiple !== null && (
            <div className="shrink-0 rounded-xl bg-emerald-50 px-4 py-2 text-right">
              <p className="text-2xl font-bold text-emerald-700">
                {multiple.toFixed(1)}x
              </p>
              <p className="text-xs text-emerald-700">Overall growth</p>
            </div>
          )}
        </div>

        <div className="mt-6 h-72 w-full sm:h-96">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={
                isMobile
                  ? { top: 36, right: 16, left: 8, bottom: 0 }
                  : { top: 56, right: 56, left: 56, bottom: 0 }
              }
            >
              <defs>
                <linearGradient
                  id="earningCurveFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#059669" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#059669" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" tick={{ fontSize: isMobile ? 10 : 12 }} />
              <YAxis
                tick={{ fontSize: isMobile ? 10 : 12 }}
                tickFormatter={(v: number) => `${v}x`}
                width={isMobile ? 32 : 60}
                label={
                  isMobile
                    ? undefined
                    : {
                        value: "Relative Earnings",
                        angle: -90,
                        position: "insideLeft",
                        fontSize: 12,
                      }
                }
              />
              <Tooltip
                formatter={(value, name) => [`${Number(value).toFixed(2)}x`, name]}
              />
              <Area
                type="monotone"
                dataKey="actual"
                name="Relative earnings"
                stroke="#059669"
                strokeWidth={2}
                fill="url(#earningCurveFill)"
                dot={<AnnotatedDot compact={isMobile} />}
                activeDot={{ r: 5 }}
              />
              <Area
                type="monotone"
                dataKey="projected"
                name="Projected"
                stroke="#059669"
                strokeWidth={2}
                strokeDasharray="6 4"
                fill="none"
                dot={<AnnotatedDot compact={isMobile} />}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <h3 className="mb-3 mt-6 text-sm font-semibold text-gray-900">
          Key highlights
        </h3>
        <div
          className={`grid grid-cols-2 gap-4 ${projectedMultiple !== null ? "sm:grid-cols-5" : "sm:grid-cols-4"}`}
        >
          <div className="rounded-xl bg-emerald-50 p-4">
            <p className="text-2xl font-bold text-emerald-700">
              {multiple !== null ? `${multiple.toFixed(1)}x` : "—"}
            </p>
            <p className="text-xs text-gray-600">
              Overall growth since {firstYear}
            </p>
          </div>
          {projectedMultiple !== null && (
            <div className="rounded-xl bg-indigo-50 p-4">
              <p className="text-2xl font-bold text-indigo-700">
                🔮 {projectedMultiple.toFixed(1)}x
              </p>
              <p className="text-xs text-gray-600">
                Projected growth to {lastFutureEntry?.year}
              </p>
            </div>
          )}
          <div className="rounded-xl bg-amber-50 p-4">
            <p className="text-2xl font-bold text-amber-700">
              🏆 {promotionCount}
            </p>
            <p className="text-xs text-gray-600">Promotion</p>
          </div>
          <div className="rounded-xl bg-violet-50 p-4">
            <p className="text-2xl font-bold text-violet-700">
              💼 {switchCount}
            </p>
            <p className="text-xs text-gray-600">Company switch</p>
          </div>
          <div className="rounded-xl bg-sky-50 p-4">
            <p className="text-2xl font-bold text-sky-700">
              💰 {additionalIncomeCount}
            </p>
            <p className="text-xs text-gray-600">Additional income streams</p>
          </div>
        </div>
      </div>

      <div className="flex-1" />

      <button
        type="button"
        onClick={handleDownload}
        className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-gray-300 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3v12" />
          <path d="M7 10l5 5 5-5" />
          <path d="M5 21h14" />
        </svg>
        Download
      </button>
    </div>
  );
});
