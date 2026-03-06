export type TideMode = "foraging" | "fishing";

export type StationKey = "pillar-point" | "golden-gate";

export type TidePoint = {
  timestamp: string;
  height: number;
  daylight: boolean;
  negative: boolean;
  safeForaging: boolean;
  primeForaging: boolean;
};

export type TideEvent = {
  timestamp: string;
  height: number;
  kind: "H" | "L";
  daylight: boolean;
  safeForaging: boolean;
  primeForaging: boolean;
};

export type TideWindow = {
  start: string;
  end: string;
  minHeight: number;
  maxHeight: number;
  prime: boolean;
  durationHours: number;
};

export type StationDashboard = {
  key: StationKey;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  latitude: number;
  longitude: number;
  timeZone: string;
  currentHeight: number | null;
  chartPoints: TidePoint[];
  upcomingEvents: TideEvent[];
  nextNegativeEvent: TideEvent | null;
  nextHighEvent: TideEvent | null;
  nextSafeWindow: TideWindow | null;
  safeWindows: TideWindow[];
  primeWindows: TideWindow[];
  lowestLow: TideEvent | null;
  highestHigh: TideEvent | null;
  source: "tides-near-me" | "noaa" | "unavailable";
  sourceUrl: string | null;
  resolvedStationName: string;
  usedAlternateStation: boolean;
  fallbackChain: string[];
  status: "live" | "fallback" | "empty";
  notes: string[];
};

export type BayAreaTidesDashboard = {
  generatedAt: string;
  stationOrder: StationKey[];
  stations: Record<StationKey, StationDashboard>;
};
