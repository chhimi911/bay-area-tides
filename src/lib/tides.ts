import SunCalc from "suncalc";

import type {
  BayAreaTidesDashboard,
  StationDashboard,
  StationKey,
  TideEvent,
  TidePoint,
  TideWindow
} from "@/lib/tides-types";

type StationConfig = {
  key: StationKey;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  latitude: number;
  longitude: number;
  timeZone: string;
  noaaStationId: string;
  noaaStationName: string;
  tidesNearMeId?: number;
  tidesNearMeUrl?: string;
  alternates: StationKey[];
};

type TideDataset = {
  stationName: string;
  chartPoints: TidePoint[];
  events: TideEvent[];
  source: "tides-near-me" | "noaa";
  sourceUrl: string;
};

type ResolvedDataset = {
  dataset: TideDataset | null;
  resolvedConfig: StationConfig;
  fallbackChain: string[];
};

const PACIFIC_TZ = "America/Los_Angeles";
const CHART_RANGE_HOURS = 108;
const LOOKAHEAD_DAYS = 30;
const LOOKBACK_DAYS = 1;

const STATIONS: Record<StationKey, StationConfig> = {
  "pillar-point": {
    key: "pillar-point",
    name: "Pillar Point",
    shortName: "Pillar",
    tagline: "Outer coast swing",
    description: "Pillar Point catches the cleanest low-water swings for reef and tidepool runs.",
    latitude: 37.4956,
    longitude: -122.4984,
    timeZone: PACIFIC_TZ,
    noaaStationId: "9414131",
    noaaStationName: "Pillar Point Harbor",
    alternates: ["golden-gate"]
  },
  "golden-gate": {
    key: "golden-gate",
    name: "Golden Gate",
    shortName: "Golden Gate",
    tagline: "Gate pulse",
    description: "Golden Gate gives you a sharper current pulse and cleaner high-tide read for crabbing runs.",
    latitude: 37.8199,
    longitude: -122.4783,
    timeZone: PACIFIC_TZ,
    noaaStationId: "9414290",
    noaaStationName: "San Francisco",
    alternates: ["pillar-point"]
  }
};

export async function getBayAreaTidesDashboard(): Promise<BayAreaTidesDashboard> {
  const now = new Date();

  const stations = await Promise.all(
    Object.values(STATIONS).map(async (config) => {
      const resolved = await resolveStationDataset(config.key, now);
      return [config.key, buildStationDashboard(config, resolved, now)] as const;
    })
  );

  return {
    generatedAt: now.toISOString(),
    stationOrder: Object.keys(STATIONS) as StationKey[],
    stations: Object.fromEntries(stations) as Record<StationKey, StationDashboard>
  };
}

function buildStationDashboard(
  requestedConfig: StationConfig,
  resolved: ResolvedDataset,
  now: Date
): StationDashboard {
  if (!resolved.dataset) {
    return {
      key: requestedConfig.key,
      name: requestedConfig.name,
      shortName: requestedConfig.shortName,
      tagline: requestedConfig.tagline,
      description: requestedConfig.description,
      latitude: requestedConfig.latitude,
      longitude: requestedConfig.longitude,
      timeZone: requestedConfig.timeZone,
      currentHeight: null,
      chartPoints: [],
      upcomingEvents: [],
      nextNegativeEvent: null,
      nextHighEvent: null,
      nextSafeWindow: null,
      safeWindows: [],
      primeWindows: [],
      lowestLow: null,
      highestHigh: null,
      source: "unavailable",
      sourceUrl: null,
      resolvedStationName: requestedConfig.name,
      usedAlternateStation: false,
      fallbackChain: resolved.fallbackChain,
      status: "empty",
      notes: ["No tide feed answered for this station or its fallback chain."]
    };
  }

  const chartPoints = resolved.dataset.chartPoints.filter((point) => {
    const timestamp = new Date(point.timestamp).getTime();
    return timestamp >= now.getTime() - 12 * 60 * 60 * 1000 && timestamp <= now.getTime() + CHART_RANGE_HOURS * 60 * 60 * 1000;
  });

  const upcomingEvents = resolved.dataset.events
    .filter((event) => new Date(event.timestamp).getTime() >= now.getTime())
    .slice(0, 16);

  const safeWindows = buildWindows(resolved.dataset.chartPoints, (point) => point.safeForaging)
    .filter((window) => new Date(window.end).getTime() >= now.getTime())
    .slice(0, 8);

  const primeWindows = buildWindows(resolved.dataset.chartPoints, (point) => point.primeForaging)
    .filter((window) => new Date(window.end).getTime() >= now.getTime())
    .slice(0, 6);

  const nextNegativeEvent =
    resolved.dataset.events.find(
      (event) => event.kind === "L" && event.height < 0 && new Date(event.timestamp).getTime() >= now.getTime()
    ) ?? null;

  const nextHighEvent =
    resolved.dataset.events.find(
      (event) => event.kind === "H" && new Date(event.timestamp).getTime() >= now.getTime()
    ) ?? null;

  const lowestLow =
    resolved.dataset.events
      .filter((event) => event.kind === "L")
      .reduce<TideEvent | null>((lowest, event) => {
        if (!lowest || event.height < lowest.height) {
          return event;
        }

        return lowest;
      }, null) ?? null;

  const highestHigh =
    resolved.dataset.events
      .filter((event) => event.kind === "H")
      .reduce<TideEvent | null>((highest, event) => {
        if (!highest || event.height > highest.height) {
          return event;
        }

        return highest;
      }, null) ?? null;

  const usedAlternateStation = resolved.resolvedConfig.key !== requestedConfig.key;
  const notes: string[] = [];

  if (usedAlternateStation) {
    notes.push(`Switched to ${resolved.resolvedConfig.name} after the primary station feed came back empty.`);
  }

  if (!nextNegativeEvent) {
    notes.push("No negative low shows up in the next 30 days for this station.");
  }

  if (!safeWindows[0] && nextNegativeEvent) {
    notes.push("The next negative low lands outside daylight.");
  }

  return {
    key: requestedConfig.key,
    name: requestedConfig.name,
    shortName: requestedConfig.shortName,
    tagline: requestedConfig.tagline,
    description: requestedConfig.description,
    latitude: requestedConfig.latitude,
    longitude: requestedConfig.longitude,
    timeZone: requestedConfig.timeZone,
    currentHeight: getInterpolatedHeight(chartPoints, now) ?? getInterpolatedHeight(resolved.dataset.chartPoints, now),
    chartPoints,
    upcomingEvents,
    nextNegativeEvent,
    nextHighEvent,
    nextSafeWindow: safeWindows[0] ?? null,
    safeWindows,
    primeWindows,
    lowestLow,
    highestHigh,
    source: resolved.dataset.source,
    sourceUrl: resolved.dataset.sourceUrl,
    resolvedStationName: resolved.dataset.stationName,
    usedAlternateStation,
    fallbackChain: resolved.fallbackChain,
    status: usedAlternateStation ? "fallback" : "live",
    notes
  };
}

async function resolveStationDataset(
  stationKey: StationKey,
  now: Date,
  visited = new Set<StationKey>()
): Promise<ResolvedDataset> {
  const config = STATIONS[stationKey];

  if (visited.has(stationKey)) {
    return {
      dataset: null,
      resolvedConfig: config,
      fallbackChain: Array.from(visited)
    };
  }

  visited.add(stationKey);

  const candidates = [
    () => fetchTidesNearMeDataset(config),
    () => fetchNoaaDataset(config, now)
  ];

  for (const candidate of candidates) {
    try {
      const dataset = await candidate();
      if (dataset && dataset.chartPoints.length > 0 && dataset.events.length > 0) {
        return {
          dataset,
          resolvedConfig: config,
          fallbackChain: Array.from(visited)
        };
      }
    } catch {
      continue;
    }
  }

  for (const alternate of config.alternates) {
    const resolved = await resolveStationDataset(alternate, now, visited);
    if (resolved.dataset) {
      return {
        ...resolved,
        fallbackChain: [config.key, ...resolved.fallbackChain.filter((entry) => entry !== config.key)]
      };
    }
  }

  return {
    dataset: null,
    resolvedConfig: config,
    fallbackChain: Array.from(visited)
  };
}

async function fetchTidesNearMeDataset(config: StationConfig): Promise<TideDataset | null> {
  if (!config.tidesNearMeId || !config.tidesNearMeUrl) {
    return null;
  }

  const response = await fetch(`https://tidesnear.me/api/v2/stations/tide/${config.tidesNearMeId}?language=en`, {
    cache: "no-store"
  });

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as {
    name?: string;
    lat?: number;
    lng?: number;
    timezone?: string;
    next_seven_days?: Record<
      string,
      {
        tidal_events?: Array<{
          timestamp: string;
          high: boolean;
          height_ft: number;
        }>;
      }
    >;
  };

  if (!payload.next_seven_days) {
    return null;
  }

  const events = Object.values(payload.next_seven_days)
    .flatMap((day) => day.tidal_events ?? [])
    .map<TideEvent>((event) => {
      const timestamp = new Date(event.timestamp);
      const daylight = isDaylight(timestamp, payload.lat ?? config.latitude, payload.lng ?? config.longitude);

      return {
        timestamp: timestamp.toISOString(),
        height: Number(event.height_ft),
        kind: event.high ? "H" : "L",
        daylight,
        safeForaging: !event.high && Number(event.height_ft) < 0 && daylight,
        primeForaging: !event.high && Number(event.height_ft) < -1 && daylight
      };
    })
    .sort((left, right) => new Date(left.timestamp).getTime() - new Date(right.timestamp).getTime());

  const chartPoints = events.map<TidePoint>((event) => ({
    timestamp: event.timestamp,
    height: event.height,
    daylight: event.daylight,
    negative: event.height < 0,
    safeForaging: event.safeForaging,
    primeForaging: event.primeForaging
  }));

  return {
    stationName: payload.name ?? config.name,
    chartPoints,
    events,
    source: "tides-near-me",
    sourceUrl: config.tidesNearMeUrl
  };
}

async function fetchNoaaDataset(config: StationConfig, now: Date): Promise<TideDataset> {
  const beginDate = formatNoaaDate(addDays(now, LOOKBACK_DAYS * -1));
  const endDate = formatNoaaDate(addDays(now, LOOKAHEAD_DAYS));

  const baseParams = new URLSearchParams({
    application: "BayAreaTides",
    begin_date: beginDate,
    end_date: endDate,
    datum: "MLLW",
    station: config.noaaStationId,
    time_zone: "gmt",
    units: "english",
    format: "json"
  });

  const [seriesResponse, eventResponse] = await Promise.all([
    fetch(`https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?${baseParams.toString()}&product=predictions&interval=30`, {
      cache: "no-store"
    }),
    fetch(`https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?${baseParams.toString()}&product=predictions&interval=hilo`, {
      cache: "no-store"
    })
  ]);

  const [seriesPayload, eventPayload] = (await Promise.all([seriesResponse.json(), eventResponse.json()])) as [
    { predictions?: Array<{ t: string; v: string }>; error?: { message?: string } },
    { predictions?: Array<{ t: string; v: string; type: "H" | "L" }>; error?: { message?: string } }
  ];

  if (!seriesResponse.ok || !eventResponse.ok || seriesPayload.error || eventPayload.error) {
    throw new Error(seriesPayload.error?.message ?? eventPayload.error?.message ?? "NOAA request failed");
  }

  const chartPoints = (seriesPayload.predictions ?? []).map<TidePoint>((point) => {
    const timestamp = parseNoaaUtcTimestamp(point.t);
    const height = Number(point.v);
    const daylight = isDaylight(timestamp, config.latitude, config.longitude);

    return {
      timestamp: timestamp.toISOString(),
      height,
      daylight,
      negative: height < 0,
      safeForaging: height < 0 && daylight,
      primeForaging: height < -1 && daylight
    };
  });

  const events = (eventPayload.predictions ?? []).map<TideEvent>((event) => {
    const timestamp = parseNoaaUtcTimestamp(event.t);
    const height = Number(event.v);
    const daylight = isDaylight(timestamp, config.latitude, config.longitude);

    return {
      timestamp: timestamp.toISOString(),
      height,
      kind: event.type,
      daylight,
      safeForaging: event.type === "L" && height < 0 && daylight,
      primeForaging: event.type === "L" && height < -1 && daylight
    };
  });

  return {
    stationName: config.noaaStationName,
    chartPoints,
    events,
    source: "noaa",
    sourceUrl: `https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?${baseParams.toString()}&product=predictions`
  };
}

function buildWindows(points: TidePoint[], matcher: (point: TidePoint) => boolean): TideWindow[] {
  const windows: TideWindow[] = [];
  let active: TideWindow | null = null;

  for (const point of points) {
    if (matcher(point)) {
      if (!active) {
        active = {
          start: point.timestamp,
          end: point.timestamp,
          minHeight: point.height,
          maxHeight: point.height,
          prime: point.primeForaging,
          durationHours: 0
        };
      } else {
        active.end = point.timestamp;
        active.minHeight = Math.min(active.minHeight, point.height);
        active.maxHeight = Math.max(active.maxHeight, point.height);
        active.prime = active.prime || point.primeForaging;
      }

      continue;
    }

    if (active) {
      active.durationHours = getDurationHours(active.start, active.end);
      windows.push(active);
      active = null;
    }
  }

  if (active) {
    active.durationHours = getDurationHours(active.start, active.end);
    windows.push(active);
  }

  return windows;
}

function getInterpolatedHeight(points: TidePoint[], now: Date): number | null {
  if (points.length === 0) {
    return null;
  }

  const target = now.getTime();

  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const previousTime = new Date(previous.timestamp).getTime();
    const currentTime = new Date(current.timestamp).getTime();

    if (target < previousTime || target > currentTime) {
      continue;
    }

    const span = currentTime - previousTime;
    if (span <= 0) {
      return current.height;
    }

    const ratio = (target - previousTime) / span;
    return Number((previous.height + (current.height - previous.height) * ratio).toFixed(2));
  }

  return points[0]?.height ?? null;
}

function isDaylight(timestamp: Date, latitude: number, longitude: number) {
  const times = SunCalc.getTimes(timestamp, latitude, longitude);
  return timestamp >= times.sunrise && timestamp <= times.sunset;
}

function parseNoaaUtcTimestamp(value: string) {
  return new Date(value.replace(" ", "T") + ":00Z");
}

function formatNoaaDate(value: Date) {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

function addDays(value: Date, dayCount: number) {
  const next = new Date(value);
  next.setUTCDate(next.getUTCDate() + dayCount);
  return next;
}

function getDurationHours(start: string, end: string) {
  const delta = new Date(end).getTime() - new Date(start).getTime();
  return Number((delta / (60 * 60 * 1000)).toFixed(1));
}
