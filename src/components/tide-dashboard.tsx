"use client";

import { useState } from "react";
import {
  Clock3,
  Fish,
  Info,
  MapPinned,
  MoonStar,
  Sailboat,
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
  const leadStation = getLeadStation(data, mode);
  const modeTarget = mode === "foraging" ? station.nextNegativeEvent : station.nextHighEvent;

  return (
    <div className="mx-auto min-h-screen w-full max-w-[1600px] px-6 pb-10 pt-10 lg:px-8 lg:pb-16">
      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_456px]">
        <div className="space-y-10">
          <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
            <div className="max-w-[860px] space-y-8">
              <div className="inline-flex items-center gap-3 rounded-full bg-[#dce9f4] px-5 py-3 text-[13px] font-extrabold uppercase tracking-[0.24em] text-bay-blue">
                <Waves className="h-4 w-4" />
                Bay Area Tides
              </div>

              <div className="space-y-5">
                <h1 className="max-w-[820px] text-[64px] font-extrabold leading-[0.98] tracking-[-0.07em] text-bay-text sm:text-[82px]">
                  The Bay is <span className="text-bay-blue">Calling.</span>
                </h1>
                <p className="max-w-[820px] text-[25px] leading-[1.5] tracking-[-0.03em] text-bay-body">
                  Track negative lows at Pillar Point and Golden Gate. Switch modes to optimize your next coastal
                  adventure.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <ModeButton active={mode === "foraging"} icon={Shell} label="Foraging" onClick={() => setMode("foraging")} />
                <ModeButton
                  active={mode === "fishing"}
                  icon={Sailboat}
                  label="Fishing / Crabbing"
                  onClick={() => setMode("fishing")}
                />
              </div>
            </div>

            <FastestShotCard leadStation={leadStation} mode={mode} />
          </section>

          <section className="space-y-6">
            <div className="flex flex-wrap gap-3">
              {data.stationOrder.map((key) => {
                const item = data.stations[key];
                const active = stationKey === key;

                return (
                  <button
                    className={cn(
                      "rounded-full border px-5 py-2 text-sm font-bold tracking-[-0.02em] transition",
                      active
                        ? "border-bay-mintLine bg-bay-mint text-bay-mintText"
                        : "border-bay-line bg-white text-bay-body hover:border-[#cfd8e3] hover:text-bay-text"
                    )}
                    key={key}
                    onClick={() => setStationKey(key)}
                    type="button"
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>

            <button
              className="grid w-full gap-6 rounded-[2.4rem] border border-bay-mintLine bg-bay-mint px-8 py-7 text-left shadow-panel transition hover:translate-y-[-1px] lg:grid-cols-[minmax(0,1fr)_220px]"
              onClick={() => setStationKey(station.key)}
              type="button"
            >
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-[33px] font-extrabold tracking-[-0.05em] text-bay-text">{station.name}</h2>
                  <span className="inline-flex items-center gap-2 text-[20px] font-semibold tracking-[-0.04em] text-[#20b888]">
                    <span className="h-3 w-3 rounded-full bg-[#20b888]" />
                    {station.status === "fallback" ? "Fallback" : "Live"}
                  </span>
                </div>
                <p className="mt-3 text-[18px] tracking-[-0.03em] text-[#3c958b]">
                  {station.tagline.toLowerCase()} • {station.resolvedStationName}
                </p>
              </div>
              <div className="self-center text-right">
                <p className="text-[14px] font-extrabold uppercase tracking-[0.22em] text-[#66c2b8]">Waterline now</p>
                <p className="mt-1 text-[40px] font-extrabold tracking-[-0.06em] text-bay-mintText">
                  {station.currentHeight !== null ? station.currentHeight.toFixed(2) : "--"}
                  <span className="ml-1 text-[23px]">FT</span>
                </p>
              </div>
            </button>
          </section>

          <Card className="overflow-hidden rounded-[2.2rem] border-bay-line bg-white">
            <CardHeader className="gap-10 px-10 pb-0 pt-10 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-[420px] space-y-5">
                <CardTitle className="text-[27px] font-extrabold tracking-[-0.05em] text-bay-text">
                  Detailed Forecast
                </CardTitle>
                <CardDescription className="text-[18px] leading-[1.55] tracking-[-0.03em] text-bay-body">
                  {mode === "foraging"
                    ? "Blue bands mark daylight windows under 0.0 ft. Yellow bands mark prime water under -1.0 ft."
                    : "Track the swell curve and line up the next high push."}
                </CardDescription>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <MetricChip
                  accent="blue"
                  icon={mode === "foraging" ? MoonStar : Fish}
                  label={mode === "foraging" ? "Next neg low" : "Next high tide"}
                  value={modeTarget ? formatCompactEvent(modeTarget, station.timeZone) : "No target"}
                  detail={modeTarget ? `${modeTarget.height.toFixed(2)} ft` : "The horizon stayed flat"}
                />
                <MetricChip
                  accent="yellow"
                  icon={Zap}
                  label={mode === "foraging" ? "Safe window" : "Best high"}
                  value={
                    mode === "foraging"
                      ? station.nextSafeWindow
                        ? formatWindowValue(station.nextSafeWindow, station.timeZone)
                        : "No daylight low"
                      : station.highestHigh
                        ? formatCompactEvent(station.highestHigh, station.timeZone)
                        : "No peak loaded"
                  }
                  detail={
                    mode === "foraging"
                      ? station.nextSafeWindow
                        ? `${station.nextSafeWindow.minHeight.toFixed(2)} ft @ floor`
                        : "Wait for the next cycle"
                      : station.highestHigh
                        ? `${station.highestHigh.height.toFixed(2)} ft peak`
                        : "The feed stayed empty"
                  }
                />
              </div>
            </CardHeader>

            <CardContent className="px-8 pb-8 pt-8 sm:px-10 sm:pb-10">
              <div className="rounded-[2rem] border border-bay-lineSoft bg-[#fbfcfe] p-4 sm:p-5">
                <TideChart mode={mode} station={station} />
              </div>
            </CardContent>
          </Card>
        </div>

        <aside className="grid content-start gap-6">
          <WindowsCard mode={mode} station={station} />

          <Card className="rounded-[2rem] border-bay-line bg-white">
            <CardHeader className="px-8 pb-0 pt-8">
              <div className="flex items-center gap-4">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#eef2f7] text-[#8e9bb0]">
                  <Info className="h-5 w-5" />
                </span>
                <CardTitle className="text-[24px] font-extrabold tracking-[-0.05em] text-bay-text">Feed Notes</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="px-8 pb-8 pt-8">
              <div className="relative rounded-[2rem] border border-[#cfe1ef] bg-[#e9f2fb] px-6 py-5">
                <p className="text-[18px] font-extrabold tracking-[-0.04em] text-[#163e70]">
                  {station.source === "noaa" ? "NOAA drives this station." : "The live feed drives this station."}
                </p>
                <p className="mt-2 max-w-[300px] text-[15px] leading-8 tracking-[-0.02em] text-[#3681c4]">
                  {station.notes[0] ?? "The primary station feed answered cleanly. Data is verified and current."}
                </p>
                <span className="absolute bottom-4 right-4 inline-flex h-16 w-16 items-center justify-center rounded-full border border-bay-line bg-white text-bay-navy shadow-panel">
                  <MoonStar className="h-8 w-8" />
                </span>
              </div>
              <p className="mt-10 text-center text-[12px] font-extrabold uppercase tracking-[0.22em] text-[#c0cad8]">
                Refreshed {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(data.generatedAt))}
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>

      <nav className="mt-14 flex items-center justify-center gap-10 text-[#afb6c2]">
        <MoonStar className="h-7 w-7" />
        <Sailboat className="h-7 w-7" />
        <Fish className="h-7 w-7" />
        <Waves className="h-7 w-7" />
      </nav>
    </div>
  );
}

function FastestShotCard({
  leadStation,
  mode
}: {
  leadStation: StationDashboard | undefined;
  mode: TideMode;
}) {
  const event = mode === "foraging" ? leadStation?.nextNegativeEvent ?? null : leadStation?.nextHighEvent ?? null;

  return (
    <Card className="rounded-[2.2rem] border-bay-line bg-white px-8 py-7">
      <CardHeader className="p-0">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[14px] font-extrabold uppercase tracking-[0.22em] text-[#8696b0]">Fastest shot</p>
            <h3 className="mt-3 text-[28px] font-extrabold tracking-[-0.05em] text-bay-text">
              {leadStation?.name ?? "No station"}
            </h3>
            <p className="mt-2 text-[18px] tracking-[-0.03em] text-[#8e9bb0]">
              {mode === "foraging" ? "Next daylight low" : "Next high tide"}
            </p>
          </div>
          <Badge className="px-4 py-2 text-[13px] font-extrabold uppercase tracking-[0.02em]" variant="secondary">
            {mode === "foraging" ? "Lead low" : "Lead high"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0 pt-8">
        <CountdownClock target={event?.timestamp ?? null} />
        <p className="mt-5 flex items-center gap-3 text-[15px] tracking-[-0.02em] text-[#95a3bb]">
          <Clock3 className="h-4 w-4 fill-current" />
          {leadStation && event ? describeTarget(event, leadStation) : "The loaded horizon does not show a target tide yet."}
        </p>
      </CardContent>
    </Card>
  );
}

function ModeButton({
  active,
  icon: Icon,
  label,
  onClick
}: {
  active: boolean;
  icon: typeof Shell;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      className={cn(
        "h-[64px] gap-3 rounded-full border px-7 text-[18px] font-extrabold tracking-[-0.03em] shadow-none",
        active
          ? "border-bay-navy bg-bay-navy text-white hover:bg-[#0b1738]"
          : "border-bay-line bg-white text-[#364b68] hover:bg-[#fbfcfd]"
      )}
      onClick={onClick}
      variant={active ? "default" : "outline"}
    >
      <Icon className="h-5 w-5" />
      {label}
    </Button>
  );
}

function MetricChip({
  accent,
  icon: Icon,
  label,
  value,
  detail
}: {
  accent: "blue" | "yellow";
  icon: typeof MoonStar;
  label: string;
  value: string;
  detail: string;
}) {
  const accentClass =
    accent === "blue"
      ? "border-[#dfe8f2] bg-[#f5f8fc] text-bay-text [&_.eyebrow]:text-[#90a0b9] [&_.icon]:text-bay-blue [&_.detail]:text-[#8fa0bb]"
      : "border-bay-yellowLine bg-bay-yellow text-bay-text [&_.eyebrow]:text-bay-yellowText [&_.icon]:text-bay-yellowText [&_.detail]:text-[#db9b39]";

  return (
    <div className={cn("min-w-[258px] rounded-[2rem] border px-6 py-7", accentClass)}>
      <p className="eyebrow text-[13px] font-extrabold uppercase tracking-[0.16em]">{label}</p>
      <div className="mt-3 flex items-start gap-4">
        <Icon className="icon mt-1 h-6 w-6" />
        <div>
          <p className="text-[18px] font-extrabold tracking-[-0.04em]">{value}</p>
          <p className="detail mt-1 text-[15px] tracking-[-0.02em]">{detail}</p>
        </div>
      </div>
    </div>
  );
}

function WindowsCard({ mode, station }: { mode: TideMode; station: StationDashboard }) {
  const highEvents = station.upcomingEvents.filter((event) => event.kind === "H").slice(0, 4);

  return (
    <Card className="rounded-[2rem] border-bay-line bg-white">
      <CardHeader className="px-8 pb-0 pt-8">
        <div className="flex items-center gap-4">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-bay-blue">
            <MapPinned className="h-6 w-6" />
          </span>
          <div>
            <CardTitle className="text-[24px] font-extrabold tracking-[-0.05em] text-bay-text">
              {mode === "foraging" ? "Foraging Windows" : "High Tide Windows"}
            </CardTitle>
            <CardDescription className="mt-3 text-[15px] tracking-[-0.02em] text-[#8e9bb0]">
              {mode === "foraging" ? "Move on the blue, sprint on the yellow." : "Move before the crest breaks."}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 px-8 pb-8 pt-8">
        {mode === "foraging"
          ? station.safeWindows.slice(0, 4).map((window) => <WindowRow key={window.start} station={station} window={window} />)
          : highEvents.map((event) => <EventRow event={event} key={event.timestamp} station={station} />)}
        {mode === "foraging" && station.safeWindows.length === 0 ? (
          <p className="rounded-[1.75rem] border border-bay-line bg-[#f8fafc] px-5 py-6 text-[15px] text-bay-body">
            No daylight low opens inside the next 30 days.
          </p>
        ) : null}
        {mode === "fishing" && highEvents.length === 0 ? (
          <p className="rounded-[1.75rem] border border-bay-line bg-[#f8fafc] px-5 py-6 text-[15px] text-bay-body">
            No high tide landed inside the loaded horizon.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}

function WindowRow({ station, window }: { station: StationDashboard; window: TideWindow }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-[2rem] border border-bay-line bg-[#f5f7fb] px-5 py-5">
      <div>
        <p className="text-[18px] font-extrabold tracking-[-0.04em] text-bay-text">
          {formatWindowValue(window, station.timeZone)}
        </p>
        <p className="mt-2 text-[15px] tracking-[-0.02em] text-[#8fa0bb]">
          Floor {window.minHeight.toFixed(2)} ft • {window.durationHours.toFixed(1)}h
        </p>
      </div>
      <span className="rounded-full bg-[#e8faf2] px-4 py-2 text-[13px] font-extrabold text-[#0fa669]">
        {window.prime ? "Prime" : "Safe"}
      </span>
    </div>
  );
}

function EventRow({ event, station }: { event: TideEvent; station: StationDashboard }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-[2rem] border border-bay-line bg-[#f5f7fb] px-5 py-5">
      <div>
        <p className="text-[18px] font-extrabold tracking-[-0.04em] text-bay-text">
          {formatCompactEvent(event, station.timeZone)}
        </p>
        <p className="mt-2 text-[15px] tracking-[-0.02em] text-[#8fa0bb]">{event.height.toFixed(2)} ft peak</p>
      </div>
      <span className="rounded-full bg-[#edf7ff] px-4 py-2 text-[13px] font-extrabold text-bay-blue">
        {event.daylight ? "Daylight" : "Dark"}
      </span>
    </div>
  );
}

function getLeadStation(data: BayAreaTidesDashboard, mode: TideMode) {
  return data.stationOrder
    .map((key) => data.stations[key])
    .filter((station) => (mode === "foraging" ? Boolean(station.nextNegativeEvent) : Boolean(station.nextHighEvent)))
    .sort((left, right) => {
      const leftTarget = mode === "foraging" ? left.nextNegativeEvent : left.nextHighEvent;
      const rightTarget = mode === "foraging" ? right.nextNegativeEvent : right.nextHighEvent;
      return new Date(leftTarget?.timestamp ?? 0).getTime() - new Date(rightTarget?.timestamp ?? 0).getTime();
    })[0];
}

function formatCompactEvent(event: TideEvent, timeZone: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone
  }).format(new Date(event.timestamp));
}

function formatWindowValue(window: TideWindow, timeZone: string) {
  const start = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone
  }).format(new Date(window.start));

  const end = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone
  }).format(new Date(window.end));

  return `${start} – ${end}`;
}

function describeTarget(event: TideEvent, station: StationDashboard) {
  const time = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: station.timeZone
  }).format(new Date(event.timestamp));

  return `${time} • ${event.height.toFixed(2)} ft`;
}
