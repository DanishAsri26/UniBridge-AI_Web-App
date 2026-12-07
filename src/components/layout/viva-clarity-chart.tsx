import {
  VIVA_CLARITY_SCORES,
  VIVA_LATEST_SCORE,
} from "@/data/samples/demo-dashboard";
import { getFeature } from "./features";

/**
 * Viva clarity line chart, last 10 rounds (team feedback 2026-12-07): y axis
 * 0–10 with gridlines at 0/5/10, x labels R1–R10, viva-strong line with a soft
 * viva pastel area fill, a dot per round and the score printed above the
 * latest one. Demo Mode placeholder data from src/data/samples/demo-dashboard.ts.
 *
 * The line, area, dots and gridlines are a responsive inline SVG (no chart
 * package); the axis labels and the latest score are HTML spans overlaid at
 * percentage positions matching the points. SVG text scales with the viewBox,
 * which would render ~6 px on a phone or ~22 px on a desktop — HTML keeps a
 * real 12 px (text-label) at every card width and lets each label sit centred
 * under its own point. Labels left of the plot area (viewBox padding) make
 * room for the y labels, so nothing clips at the edges.
 *
 * Below 640px (sm) only R1/R5/R10 stay labelled so the row never crowds on a
 * phone; the full data is always available to screen readers via the svg
 * title/desc and the visually hidden table.
 */
const VIEW_WIDTH = 320;
const VIEW_HEIGHT = 150;
/** Plot area inside the viewBox: left pads the y labels, top pads the latest score. */
const PLOT = { left: 24, right: 306, top: 40, bottom: 152 };
const MAX_SCORE = 10;
/** Rounds that stay labelled below 640px; the rest hide (sm:block). */
const KEY_ROUNDS = new Set(["R1", "R5", "R10"]);

/** x position of round i (0-based), evenly spaced. A single point centres. */
function xAt(i: number, count: number): number {
  if (count <= 1) return (PLOT.left + PLOT.right) / 2;
  return PLOT.left + (i * (PLOT.right - PLOT.left)) / (count - 1);
}

/** y position of a 0–10 score, measured from the top of the viewBox. */
function yAt(score: number): number {
  return PLOT.bottom - (score / MAX_SCORE) * (PLOT.bottom - PLOT.top);
}

const GRID_SCORES = [0, 5, 10] as const;

export function VivaClarityChart({
  rounds = VIVA_CLARITY_SCORES.map((r) => ({ round: r.round, score: r.score })),
  latestScore = VIVA_LATEST_SCORE,
}: {
  /** Scores oldest-first; omit for Demo Mode placeholder data. */
  rounds?: { round: string; score: number }[];
  latestScore?: string;
} = {}) {
  const POINTS = rounds.map((d, i) => ({ ...d, x: xAt(i, rounds.length), y: yAt(d.score) }));
  const LINE_PATH = POINTS.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const AREA_PATH = `${LINE_PATH} L ${POINTS[POINTS.length - 1].x} ${PLOT.bottom} L ${POINTS[0].x} ${PLOT.bottom} Z`;
  const viva = getFeature("viva");
  const latest = POINTS[POINTS.length - 1];

  return (
    <section aria-labelledby="viva-clarity-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="viva-clarity-heading" className="text-h2 text-ink">
          Viva clarity, last 10 rounds
        </h2>
        <p className={`text-small font-semibold ${viva.strongClass}`}>
          {latestScore} latest
        </p>
      </div>

      <div className="bg-canvas rounded-field w-full p-3">
        <div className="relative">
          <svg
            viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
            role="img"
            aria-labelledby="viva-clarity-title viva-clarity-desc"
            className="block h-auto w-full"
          >
            <title id="viva-clarity-title">
              Viva clarity score for each of the last 10 practice rounds
            </title>
            <desc id="viva-clarity-desc">
              A line chart rising overall from 5 out of 10 in round 1 to 8.5 out of 10 in
              round 10, with a small dip in round 4.
            </desc>

            {GRID_SCORES.map((score) => (
              <line
                key={score}
                x1={PLOT.left}
                x2={PLOT.right}
                y1={yAt(score)}
                y2={yAt(score)}
                className="stroke-line"
                strokeWidth={1}
                strokeDasharray="3 4"
              />
            ))}

            <path d={AREA_PATH} className="fill-viva opacity-75" />
            <path
              d={LINE_PATH}
              fill="none"
              className="stroke-viva-strong"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {POINTS.map((p) => (
              <circle
                key={p.round}
                cx={p.x}
                cy={p.y}
                r={p === latest ? 4 : 3}
                className={p === latest ? "fill-viva-strong stroke-canvas" : "fill-viva-strong"}
                strokeWidth={p === latest ? 2 : 0}
              />
            ))}
          </svg>

          {/* y labels, pinned to their gridlines; top % maps viewBox y to the scaled height */}
          {GRID_SCORES.map((score) => (
            <span
              key={score}
              style={{ top: `${(yAt(score) / VIEW_HEIGHT) * 100}%` }}
              className="text-label text-ink-2 absolute left-0 -translate-y-1/2"
            >
              {score}
            </span>
          ))}

          {/* latest score, floating above its dot; the translate lifts it by its own height */}
          <span
            style={{
              left: `${(latest.x / VIEW_WIDTH) * 100}%`,
              top: `${(latest.y / VIEW_HEIGHT) * 100}%`,
              transform: "translate(-50%, calc(-100% - 0.5rem))",
            }}
            className="text-small font-semibold text-viva-strong absolute"
          >
            {latest.score}
          </span>
        </div>

        {/* x labels, centred under their points (left % = point x / viewBox width) */}
        <div className="relative mt-1 h-5">
          {POINTS.map((p) => (
            <span
              key={p.round}
              style={{ left: `${(p.x / VIEW_WIDTH) * 100}%` }}
              className={`text-label text-ink-2 absolute top-0 -translate-x-1/2${
                KEY_ROUNDS.has(p.round) ? "" : " hidden sm:block"
              }`}
            >
              {p.round}
            </span>
          ))}
        </div>
      </div>

      <table className="sr-only">
        <caption>Viva clarity score by round (out of 10)</caption>
        <thead>
          <tr>
            <th scope="col">Round</th>
            <th scope="col">Score</th>
          </tr>
        </thead>
        <tbody>
          {VIVA_CLARITY_SCORES.map(({ round, score }) => (
            <tr key={round}>
              <th scope="row">{round}</th>
              <td>{score}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
