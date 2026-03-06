"use client";

import { useState } from "react";
import {
  Anchor,
  ArrowUp,
  Fish,
  MapPinned,
  MoonStar,
  Shell,
  Waves,
  Zap
} from "lucide-react";

import { CountdownClock } from "@/components/countdown-clock";
import { TideChart } from "@/components/tide-chart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type {
  BayAreaTidesDashboard,
  StationDashboard,
  StationKey,
  TideEvent,
  TideMode,
  TideWindow
} from "@/lib/tides-types";
import { cn } from "@/lib/utils";

type TideDashboardProps = {
  data: BayAreaTidesDashboard;
};

export function TideDashboard({ data }: TideDashboardProps) {
  const [mode, setMode] = useState<TideMode>("foraging");
  const [stationKey, setStationKey] = useState<StationKey>("pillar-point");

  const station = data.stations[stationKey];
  const modeTarget = mode === "foraging" ? station.nextNegativeEvent : station.nextHighEvent;
  const leadStation = getLeadStation(data, mode);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-3 rounded-full border border-slate-300/80 bg-white/75 px-4 py-2 shadow-[0_12px_40px_rgba(15,23,42,0.08)] backdrop-blur">
            <Waves className="h-4 w-4 text-sky-700" />
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-700">BayAreaTides</span>
          </div>
          <div className="max-w-2xl space-y-3">
            <h1 className="max-w-xl text-4xl font-semibold tracking-[-0.08em] text-slate-950 sm:text-6xl">
              Hit the flats when the water quits.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              Track negative lows at Pillar Point and Golden Gate. Flip to crabbing mode when you want the high-water push.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex rounded-full border border-slate-300 bg-white/80 p-1 shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
              <Button
                className={cn(
                  "rounded-full px-5",
                  mode === "foraging"
                    ? "bg-slate-950 text-white hover:bg-slate-900"
                    : "bg-transparent text-slate-600 hover:bg-slate-100"
                )}
                onClick={() => setMode("foraging")}
                size="sm"
                variant="ghost"
              >
                <Shell className="mr-2 h-4 w-4" />
                Foraging
              </Button>
              <Button
                className={cn(
                  "rounded-full px-5",
                  mode === "fishing"
                    ? "bg-slate-950 text-white hover:bg-slate-900"
                    : "bg-transparent text-slate-600 hover:bg-slate-100"
                )}
                onClick={() => setMode("fishing")}
                size="sm"
                variant="ghost"
              >
                <Fish className="mr-2 h-4 w-4" />
                Fishing / Crabbing
              </Button>
            </div>
            <p className="text-sm text-slate-500">
              {mode === "foraging"
                ? "Chase daylight lows under 0.0 ft."
                : "Chase the biggest incoming push."}
            </p>
          </div>
        </div>

        <Card className="border-slate-300/80 bg-white/80">
          <CardHeader>
            <CardTitle className="text-sm uppercase tracking-[0.24em] text-slate-500">Fastest shot</CardTitle>
            <CardDescription className="text-base text-slate-700">
              {leadStation
                ? `${leadStation.name} lines up first for ${mode === "foraging" ? "a daylight low" : "the next high"}`
                : "No live tide target yet"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {leadStation ? (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-semibold tracking-[-0.06em] text-slate-950">{leadStation.name}</p>
                    <p className="text-sm text-slate-500">{leadStation.tagline}</p>
                  </div>
                  <Badge variant={mode === "foraging" && leadStation.nextSafeWindow?.prime ? "warning" : "secondary"}>
                    {mode === "foraging" ? "Lead low" : "Lead high"}
                  </Badge>
                </div>
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <CountdownClock
                    target={(mode === "foraging" ? leadStation.nextNegativeEvent : leadStation.nextHighEvent)?.timestamp ?? null}
                  />
                </div>
                <p className="text-sm text-slate-600">
                  {describeTarget(mode === "foraging" ? leadStation.nextNegativeEvent : leadStation.nextHighEvent, leadStation)}
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-600">The feed came back empty. Reload when the source wakes up.</p>
            )}
          </CardContent>
        </Card>
      </header>

      <section className="grid gap-3 lg:grid-cols-2">
        {data.stationOrder.map((key) => {
          const item = data.stations[key];
          const active = key === stationKey;

          return (
            <button
              className={cn(
                "rounded-3xl border p-5 text-left transition",
                active
                  ? "border-slate-950 bg-slate-950 text-white shadow-[0_18px_60px_rgba(15,23,42,0.18)]"
                  : "border-slate-300/80 bg-white/75 text-slate-950 hover:border-slate-400 hover:bg-white"
              )}
              key={item.key}
              onClick={() => setStationKey(item.key)}
              type="button"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className={cn("text-xl font-semibold tracking-[-0.05em]", active ? "text-white" : "text-slate-950")}>
                    {item.name}
                  </p>
                  <p className={cn("mt-1 text-sm", active ? "text-slate-300" : "text-slate-500")}>{item.tagline}</p>
                </div>
                <Badge className={active ? "bg-white/10 text-white" : ""} variant={item.status === "fallback" ? "warning" : "secondary"}>
                  {item.status === "fallback" ? "Fallback" : "Live"}
                </Badge>
              </div>
              <p className={cn("mt-4 text-sm leading-6", active ? "text-slate-200" : "text-slate-600")}>{item.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                <span className={active ? "text-white" : "text-slate-700"}>
                  {mode === "foraging"
                    ? describeWindowChip(item.nextSafeWindow)
                    : describeEventChip(item.nextHighEvent, item.timeZone)}
                </span>
                <span className={active ? "text-slate-300" : "text-slate-500"}>
                  {item.currentHeight !== null ? `Now ${item.currentHeight.toFixed(2)} ft` : "No live waterline"}
                </span>
              </div>
            </button>
          );
        })}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.5fr_0.85fr]">
        <Card className="border-slate-300/80 bg-white/80">
          <CardHeader className="gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <CardTitle className="text-3xl font-semibold tracking-[-0.08em] text-slate-950">{station.name}</CardTitle>
              <CardDescription className="mt-2 text-base text-slate-600">
                {mode === "foraging"
                  ? "Blue bands mark daylight windows under 0.0 ft. Yellow bands mark prime water under -1.0 ft."
                  : "Track the swell curve and line up the next high push."}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">
                <MapPinned className="mr-1 h-3.5 w-3.5" />
                {station.resolvedStationName}
              </Badge>
              <Badge variant={station.source === "noaa" ? "secondary" : "default"}>
                {station.source === "noaa" ? "NOAA feed" : station.source === "tides-near-me" ? "Tides Near Me feed" : "No feed"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid gap-3 md:grid-cols-3">
              <MetricCard
                icon={mode === "foraging" ? MoonStar : ArrowUp}
                label={mode === "foraging" ? "Next negative low" : "Next high tide"}
                value={modeTarget ? formatEventTime(modeTarget, station.timeZone) : "No target"}
                detail={modeTarget ? `${modeTarget.height.toFixed(2)} ft` : "The horizon stays flat"}
              />
              <MetricCard
                icon={Zap}
                label={mode === "foraging" ? "Next safe window" : "Highest high in range"}
                value={
                  mode === "foraging"
                    ? station.nextSafeWindow
                      ? formatWindowTime(station.nextSafeWindow, station.timeZone)
                      : "No daylight low"
                    : station.highestHigh
                      ? formatEventTime(station.highestHigh, station.timeZone)
                      : "No high tide"
                }
                detail={
                  mode === "foraging"
                    ? station.nextSafeWindow
                      ? `${station.nextSafeWindow.minHeight.toFixed(2)} ft at the floor`
                      : "Wait for the next cycle"
                    : station.highestHigh
                      ? `${station.highestHigh.height.toFixed(2)} ft peak`
                      : "The feed stayed empty"
                }
              />
              <MetricCard
                icon={Anchor}
                label="Waterline now"
                value={station.currentHeight !== null ? `${station.currentHeight.toFixed(2)} ft` : "No live read"}
                detail={station.sourceUrl ? "Open source" : "No source link"}
                href={station.sourceUrl ?? undefined}
              />
            </div>

            <div className="rounded-[2rem] border border-slate-200 bg-slate-50/80 p-3 sm:p-5">
              <TideChart mode={mode} station={station} />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6">
          <Card className="border-slate-300/80 bg-white/80">
            <CardHeader>
              <CardTitle className="text-lg text-slate-950">{mode === "foraging" ? "Foraging windows" : "Upcoming highs"}</CardTitle>
              <CardDescription className="text-sm text-slate-600">
                {mode === "foraging" ? "Move on the blue, sprint on the yellow." : "Hit the rail before the crest."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {mode === "foraging"
                ? station.safeWindows.slice(0, 5).map((window) => (
                    <WindowRow key={window.start} station={station} window={window} />
                  ))
                : station.upcomingEvents
                    .filter((event) => event.kind === "H")
                    .slice(0, 5)
                    .map((event) => <EventRow event={event} key={event.timestamp} station={station} />)}
              {mode === "foraging" && station.safeWindows.length === 0 ? (
                <p className="text-sm text-slate-500">No daylight low opens inside the next 30 days.</p>
              ) : null}
              {mode === "fishing" && station.upcomingEvents.filter((event) => event.kind === "H").length === 0 ? (
                <p className="text-sm text-slate-500">No high tide landed inside the loaded horizon.</p>
              ) : null}
            </CardContent>
          </Card>

          <Card className="border-slate-300/80 bg-white/80">
            <CardHeader>
              <CardTitle className="text-lg text-slate-950">Feed notes</CardTitle>
              <CardDescription className="text-sm text-slate-600">Stay honest about the data path.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                <p className="font-medium text-slate-950">{station.source === "noaa" ? "NOAA drives this station." : "The live feed drives this station."}</p>
                <p className="mt-1">
                  {station.usedAlternateStation
                    ? `The app jumped through ${station.fallbackChain.join(" -> ")} to keep a live chart on screen.`
                    : "The primary station feed answered cleanly."}
                </p>
              </div>
              {station.notes.map((note) => (
                <p className="text-sm leading-6 text-slate-600" key={note}>
                  {note}
                </p>
              ))}
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                Refreshed {new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(data.generatedAt))}
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  href
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof Waves;
  href?: string;
}) {
  const content = (
    <div className="rounded-[1.5rem] border border-slate-200 bg-white px-4 py-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{label}</p>
        <Icon className="h-4 w-4 text-slate-500" />
      </div>
      <p className="mt-4 text-2xl font-semibold tracking-[-0.06em] text-slate-950">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{detail}</p>
    </div>
  );

  if (!href) {
    return content;
  }

  return (
    <a className="block transition hover:-translate-y-0.5" href={href} rel="noreferrer" target="_blank">
      {content}
    </a>
  );
}

function WindowRow({ station, window }: { station: StationDashboard; window: TideWindow }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div>
        <p className="text-sm font-medium text-slate-950">{formatWindowTime(window, station.timeZone)}</p>
        <p className="mt-1 text-sm text-slate-500">
          Floor {window.minHeight.toFixed(2)} ft · {window.durationHours.toFixed(1)}h
        </p>
      </div>
      <Badge variant={window.prime ? "warning" : "secondary"}>{window.prime ? "Prime" : "Safe"}</Badge>
    </div>
  );
}

function EventRow({ event, station }: { event: TideEvent; station: StationDashboard }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div>
        <p className="text-sm font-medium text-slate-950">{formatEventTime(event, station.timeZone)}</p>
        <p className="mt-1 text-sm text-slate-500">{event.height.toFixed(2)} ft peak</p>
      </div>
      <Badge variant="secondary">{event.daylight ? "Daylight" : "Dark"}</Badge>
    </div>
  );
}

function getLeadStation(data: BayAreaTidesDashboard, mode: TideMode) {
  return data.stationOrder
    .map((key) => data.stations[key])
    .filter((station) => {
      if (mode === "foraging") {
        return Boolean(station.nextNegativeEvent);
      }

      return Boolean(station.nextHighEvent);
    })
    .sort((left, right) => {
      const leftTarget = mode === "foraging" ? left.nextNegativeEvent : left.nextHighEvent;
      const rightTarget = mode === "foraging" ? right.nextNegativeEvent : right.nextHighEvent;
      return new Date(leftTarget?.timestamp ?? 0).getTime() - new Date(rightTarget?.timestamp ?? 0).getTime();
    })[0];
}

function formatEventTime(event: TideEvent, timeZone: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    month: "short",
    day: "numeric",
    timeZone
  }).format(new Date(event.timestamp));
}

function formatWindowTime(window: TideWindow, timeZone: string) {
  const start = new Date(window.start);
  const end = new Date(window.end);
  const startLabel = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone
  }).format(start);
  const endLabel = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone
  }).format(end);

  return `${startLabel} -> ${endLabel}`;
}

function describeTarget(event: TideEvent | null, station: StationDashboard) {
  if (!event) {
    return "The loaded horizon does not show a target tide yet.";
  }

  return `${formatEventTime(event, station.timeZone)} · ${event.height.toFixed(2)} ft · ${event.daylight ? "daylight" : "dark water"}`;
}

function describeWindowChip(window: TideWindow | null) {
  if (!window) {
    return "No daylight low";
  }

  return window.prime ? "Prime daylight low" : "Safe daylight low";
}

function describeEventChip(event: TideEvent | null, timeZone: string) {
  if (!event) {
    return "No upcoming high";
  }

  return `Next high ${new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone
  }).format(new Date(event.timestamp))}`;
}
