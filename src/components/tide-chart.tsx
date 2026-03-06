"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import type { StationDashboard, TideMode } from "@/lib/tides-types";

type TideChartProps = {
  mode: TideMode;
  station: StationDashboard;
};

export function TideChart({ mode, station }: TideChartProps) {
  const data = station.chartPoints.map((point) => ({
    ts: new Date(point.timestamp).getTime(),
    height: point.height,
    daylight: point.daylight,
    safeForaging: point.safeForaging,
    primeForaging: point.primeForaging
  }));

  const yValues = data.map((point) => point.height);
  const minY = Math.floor(Math.min(...yValues, -1.5)) - 0.5;
  const maxY = Math.ceil(Math.max(...yValues, 5.5)) + 0.5;

  const windows = mode === "foraging" ? station.safeWindows : [];
  const target = mode === "foraging" ? station.nextNegativeEvent : station.nextHighEvent;

  return (
    <div className="h-[290px] w-full sm:h-[340px]">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 12, right: 16, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="tide-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#9ed8fb" stopOpacity={0.72} />
              <stop offset="100%" stopColor="#d8eefc" stopOpacity={0.18} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#edf2f7" strokeDasharray="1 0" />
          <XAxis
            dataKey="ts"
            domain={["dataMin", "dataMax"]}
            minTickGap={28}
            axisLine={false}
            tick={{ fill: "#94a3b8", fontSize: 11, fontWeight: 700 }}
            tickLine={false}
            tickFormatter={(value) => formatChartTick(value, station.timeZone)}
            type="number"
          />
          <YAxis
            domain={[minY, maxY]}
            axisLine={false}
            tick={{ fill: "#94a3b8", fontSize: 11, fontWeight: 700 }}
            tickLine={false}
            tickFormatter={(value) => `${value.toFixed(1)}'`}
            width={54}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "20px",
              border: "1px solid #dde4ee",
              background: "rgba(255, 255, 255, 0.98)",
              boxShadow: "0 18px 40px rgba(148, 163, 184, 0.18)"
            }}
            formatter={(value: number) => [`${value.toFixed(2)} ft`, "Tide"]}
            labelFormatter={(value) => formatTooltipLabel(value, station.timeZone)}
          />
          {mode === "foraging" ? (
            <>
              <ReferenceLine stroke="#8ea2ba" strokeDasharray="5 5" y={0} />
              <ReferenceLine stroke="#ef9e92" strokeDasharray="4 5" y={-1} />
            </>
          ) : null}
          {windows.map((window) => (
            <ReferenceArea
              fill={window.prime ? "#fff1b8" : "#d9eefb"}
              fillOpacity={window.prime ? 0.24 : 0.28}
              key={window.start}
              x1={new Date(window.start).getTime()}
              x2={new Date(window.end).getTime()}
            />
          ))}
          {target ? (
            <ReferenceLine
              label={{ fill: "#94a3b8", fontSize: 11, position: "top", value: mode === "foraging" ? "Next low" : "Next high" }}
              stroke="#c9d6e4"
              strokeDasharray="3 3"
              x={new Date(target.timestamp).getTime()}
            />
          ) : null}
          <Area
            dataKey="height"
            fill="url(#tide-fill)"
            isAnimationActive={false}
            stroke="#1296e2"
            strokeWidth={3}
            type="monotone"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function formatChartTick(value: number, timeZone: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    hour12: true,
    month: "short",
    day: "numeric",
    timeZone
  }).format(value);
}

function formatTooltipLabel(value: string | number, timeZone: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone
  }).format(typeof value === "string" ? Number(value) : value);
}
