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
    <div className="h-[320px] w-full sm:h-[380px]">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 16, right: 12, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="tide-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#0369a1" stopOpacity={0.42} />
              <stop offset="100%" stopColor="#0369a1" stopOpacity={0.06} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#cbd5e1" strokeDasharray="2 6" vertical={false} />
          <XAxis
            dataKey="ts"
            domain={["dataMin", "dataMax"]}
            minTickGap={28}
            tick={{ fill: "#475569", fontSize: 11 }}
            tickFormatter={(value) => formatChartTick(value, station.timeZone)}
            type="number"
          />
          <YAxis
            domain={[minY, maxY]}
            tick={{ fill: "#475569", fontSize: 11 }}
            tickFormatter={(value) => `${value.toFixed(1)}'`}
            width={54}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "16px",
              border: "1px solid #cbd5e1",
              background: "rgba(248, 250, 252, 0.98)",
              boxShadow: "0 24px 80px rgba(15, 23, 42, 0.16)"
            }}
            formatter={(value: number) => [`${value.toFixed(2)} ft`, "Tide"]}
            labelFormatter={(value) => formatTooltipLabel(value, station.timeZone)}
          />
          {mode === "foraging" ? (
            <>
              <ReferenceLine stroke="#0f172a" strokeDasharray="6 6" y={0} />
              <ReferenceLine stroke="#dc2626" strokeDasharray="4 6" y={-1} />
            </>
          ) : null}
          {windows.map((window) => (
            <ReferenceArea
              fill={window.prime ? "#fde047" : "#bfdbfe"}
              fillOpacity={window.prime ? 0.28 : 0.2}
              key={window.start}
              x1={new Date(window.start).getTime()}
              x2={new Date(window.end).getTime()}
            />
          ))}
          {target ? (
            <ReferenceLine
              label={{ fill: "#0f172a", fontSize: 11, position: "top", value: mode === "foraging" ? "Next low" : "Next high" }}
              stroke="#0f172a"
              strokeDasharray="3 3"
              x={new Date(target.timestamp).getTime()}
            />
          ) : null}
          <Area
            dataKey="height"
            fill="url(#tide-fill)"
            isAnimationActive={false}
            stroke="#0369a1"
            strokeWidth={2.25}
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
