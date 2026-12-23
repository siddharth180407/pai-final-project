import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ErrorBar,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type SplitKey = "train" | "test";

interface BucketStat {
  bucket: string;
  balls: number;
  outs: number;
  ratePer100: number;
  ciLow: number;
  ciHigh: number;
}

interface ChartDatum extends BucketStat {
  errRange: [number, number];
}

interface DatasetBundle {
  meta: {
    sourceLabel: string;
    trainMatches: number;
    testMatches: number;
    prior: string;
  };
  train: BucketStat[];
  test: BucketStat[];
}

// Placeholder values until you swap in your local Cricsheet export (no network calls).
const CRICKET_DATA: DatasetBundle = {
  meta: {
    sourceLabel: "Sample Cricsheet-style placeholder (replace before final submit)",
    trainMatches: 1840,
    testMatches: 790,
    prior: "Beta(1, 30)",
  },
  train: [
    { bucket: "50-59", balls: 41200, outs: 1195, ratePer100: 2.9, ciLow: 2.74, ciHigh: 3.07 },
    { bucket: "60-69", balls: 29800, outs: 882, ratePer100: 2.96, ciLow: 2.77, ciHigh: 3.16 },
    { bucket: "70-79", balls: 20400, outs: 618, ratePer100: 3.03, ciLow: 2.8, ciHigh: 3.28 },
    { bucket: "80-89", balls: 13100, outs: 406, ratePer100: 3.1, ciLow: 2.81, ciHigh: 3.41 },
    { bucket: "90-99", balls: 7650, outs: 264, ratePer100: 3.45, ciLow: 3.06, ciHigh: 3.88 },
    { bucket: "100-109", balls: 4200, outs: 122, ratePer100: 2.91, ciLow: 2.43, ciHigh: 3.45 },
    { bucket: "110-119", balls: 2550, outs: 73, ratePer100: 2.88, ciLow: 2.28, ciHigh: 3.59 },
  ],
  test: [
    { bucket: "50-59", balls: 17600, outs: 507, ratePer100: 2.88, ciLow: 2.64, ciHigh: 3.14 },
    { bucket: "60-69", balls: 12700, outs: 372, ratePer100: 2.93, ciLow: 2.65, ciHigh: 3.24 },
    { bucket: "70-79", balls: 8650, outs: 259, ratePer100: 3.0, ciLow: 2.65, ciHigh: 3.38 },
    { bucket: "80-89", balls: 5500, outs: 166, ratePer100: 3.02, ciLow: 2.59, ciHigh: 3.51 },
    { bucket: "90-99", balls: 3180, outs: 105, ratePer100: 3.3, ciLow: 2.73, ciHigh: 3.96 },
    { bucket: "100-109", balls: 1790, outs: 53, ratePer100: 2.97, ciLow: 2.25, ciHigh: 3.84 },
    { bucket: "110-119", balls: 1080, outs: 31, ratePer100: 2.89, ciLow: 2.0, ciHigh: 4.04 },
  ],
};

export default function App() {
  const [split, setSplit] = useState<SplitKey>("train");

  const rows: ChartDatum[] = useMemo(
    () =>
      CRICKET_DATA[split].map((item) => ({
        ...item,
        errRange: [
          Number((item.ratePer100 - item.ciLow).toFixed(3)),
          Number((item.ciHigh - item.ratePer100).toFixed(3)),
        ],
      })),
    [split]
  );

  const eighties = rows.find((r) => r.bucket === "80-89");
  const nineties = rows.find((r) => r.bucket === "90-99");
  const delta =
    eighties && nineties
      ? Number((nineties.ratePer100 - eighties.ratePer100).toFixed(2))
      : 0;

  return (
    <main
      style={{
        fontFamily: "system-ui, -apple-system, sans-serif",
        maxWidth: 900,
        margin: "0 auto",
        padding: 24,
        color: "#0f172a",
      }}
    >
      <header style={{ marginBottom: 20 }}>
        <h1 style={{ margin: "0 0 6px", fontSize: 28 }}>
          The Nervous Nineties: Myth or Math?
        </h1>
        <p style={{ margin: 0, color: "#475569" }}>
          Probability model of batter dismissals per 100 legal balls across score brackets.
        </p>
      </header>

      <section
        style={{
          background: "#f8fafc",
          border: "1px solid #cbd5e1",
          borderRadius: 10,
          padding: 14,
          marginBottom: 18,
          fontSize: 14,
        }}
      >
        <strong>Pre-data guess:</strong> &ldquo;I&apos;m 65% sure batters get out
        more often per ball in 90&ndash;99 than in 80&ndash;89.&rdquo;{" "}
        <span style={{ color: "#64748b" }}>({CRICKET_DATA.meta.sourceLabel})</span>
      </section>

      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button
          type="button"
          onClick={() => setSplit("train")}
          style={{
            padding: "8px 14px",
            borderRadius: 8,
            border: "1px solid #0f172a",
            background: split === "train" ? "#0f172a" : "#ffffff",
            color: split === "train" ? "#ffffff" : "#0f172a",
            cursor: "pointer",
          }}
        >
          Train ({CRICKET_DATA.meta.trainMatches} matches)
        </button>
        <button
          type="button"
          onClick={() => setSplit("test")}
          style={{
            padding: "8px 14px",
            borderRadius: 8,
            border: "1px solid #b91c1c",
            background: split === "test" ? "#b91c1c" : "#ffffff",
            color: split === "test" ? "#ffffff" : "#b91c1c",
            cursor: "pointer",
          }}
        >
          Locked Test ({CRICKET_DATA.meta.testMatches} matches)
        </button>
      </div>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div style={{ border: "1px solid #e2e8f0", borderRadius: 8, padding: 12 }}>
          <div style={{ fontSize: 12, color: "#64748b" }}>80&ndash;89 Rate</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>
            {eighties ? `${eighties.ratePer100}%` : "-"}
          </div>
        </div>
        <div style={{ border: "1px solid #e2e8f0", borderRadius: 8, padding: 12 }}>
          <div style={{ fontSize: 12, color: "#64748b" }}>90&ndash;99 Rate</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>
            {nineties ? `${nineties.ratePer100}%` : "-"}
          </div>
        </div>
        <div style={{ border: "1px solid #e2e8f0", borderRadius: 8, padding: 12 }}>
          <div style={{ fontSize: 12, color: "#64748b" }}>90s minus 80s</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>
            {delta >= 0 ? `+${delta}` : delta} pp
          </div>
        </div>
      </section>

      <section
        style={{
          height: 340,
          border: "1px solid #e2e8f0",
          borderRadius: 10,
          padding: 12,
          marginBottom: 20,
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 12, right: 20, left: 0, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="bucket" />
            <YAxis unit="%" />
            <Tooltip
              formatter={(value) => [
                `${value}%`,
                "Posterior dismissal rate / 100 balls",
              ]}
            />
            <Bar dataKey="ratePer100" radius={[6, 6, 0, 0]}>
              {rows.map((entry) => (
                <Cell
                  key={entry.bucket}
                  fill={entry.bucket === "90-99" ? "#b91c1c" : "#2563eb"}
                />
              ))}
              <ErrorBar dataKey="errRange" direction="y" width={6} stroke="#0f172a" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </section>

      <section style={{ lineHeight: 1.6 }}>
        <h2 style={{ fontSize: 18, margin: "0 0 6px" }}>Model Story &amp; Limits</h2>
        <p style={{ margin: "0 0 8px" }}>
          Each legal ball in a bracket is modeled as a Bernoulli dismissal with a{" "}
          {CRICKET_DATA.meta.prior} conjugate posterior and 95% credible intervals.
        </p>
        <p style={{ margin: 0, color: "#475569" }}>
          Limitations: run-outs are lumped with bowler dismissals, and small chase targets
          cut off innings before 90.
        </p>
      </section>
    </main>
  );
}