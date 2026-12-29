export type EnclosureMaterialId = "petg-cf" | "asa";

export type IpadModelId =
  | "ipad-10-a16"
  | "ipad-air-11"
  | "ipad-air-13"
  | "ipad-pro-11-m4"
  | "ipad-pro-13-m4"
  | "ipad-mini"
  | "ipad-9";

export type SchedulingPlatform =
  | "zoom-rooms"
  | "robin"
  | "envoy"
  | "teams-web"
  | "kiosk";

export type MountingSurface =
  | "drywall-1gang"
  | "glass-mullion"
  | "sunlit-storefront";

export type PoeStandardId = "802.3af" | "802.3at" | "poe-plus-injectors";

export type CableRunLength = "under-50m" | "50-to-100m";

export interface IpadModelSpec {
  id: IpadModelId;
  name: string;
  shortName: string;
  displayLabel: string;
  connector: "USB-C" | "Lightning";
  heightMm: number;
  widthMm: number;
  depthMm: number;
  steadyWatts: number;
  peakWatts: number;
  standardEnclosureClass: boolean;
  compatibilityNote: string;
}

export const IPAD_MODELS: readonly IpadModelSpec[] = [
  {
    id: "ipad-10-a16",
    name: 'iPad (10th Gen / A16 · 10.9"–11")',
    shortName: "iPad 10th / A16",
    displayLabel: '10.9"–11"',
    connector: "USB-C",
    heightMm: 248.6,
    widthMm: 179.5,
    depthMm: 7.0,
    steadyWatts: 9.0,
    peakWatts: 20.0,
    standardEnclosureClass: true,
    compatibilityNote:
      'Fits standard 10.9"–11" flat-edge USB-C wall & glass-mullion enclosure footprints.',
  },
  {
    id: "ipad-air-11",
    name: 'iPad Air 11" (M2 / M3)',
    shortName: 'iPad Air 11"',
    displayLabel: '11"',
    connector: "USB-C",
    heightMm: 247.6,
    widthMm: 178.5,
    depthMm: 6.1,
    steadyWatts: 10.0,
    peakWatts: 20.0,
    standardEnclosureClass: true,
    compatibilityNote:
      'Fits standard 10.9"–11" flat-edge USB-C wall & glass-mullion enclosure footprints.',
  },
  {
    id: "ipad-air-13",
    name: 'iPad Air 13" (M2 / M3)',
    shortName: 'iPad Air 13"',
    displayLabel: '13"',
    connector: "USB-C",
    heightMm: 280.6,
    widthMm: 214.9,
    depthMm: 6.1,
    steadyWatts: 14.0,
    peakWatts: 28.0,
    standardEnclosureClass: false,
    compatibilityNote:
      '13" chassis requires an oversized enclosure bezel and 802.3at PoE+ delivery.',
  },
  {
    id: "ipad-pro-11-m4",
    name: 'iPad Pro 11" (M4)',
    shortName: 'iPad Pro 11" M4',
    displayLabel: '11" OLED',
    connector: "USB-C",
    heightMm: 249.7,
    widthMm: 177.5,
    depthMm: 5.3,
    steadyWatts: 11.0,
    peakWatts: 22.0,
    standardEnclosureClass: false,
    compatibilityNote:
      "Ultra-thin 5.3 mm M4 body requires a depth shim and updated landscape camera cutout.",
  },
  {
    id: "ipad-pro-13-m4",
    name: 'iPad Pro 13" (M4)',
    shortName: 'iPad Pro 13" M4',
    displayLabel: '13" OLED',
    connector: "USB-C",
    heightMm: 281.6,
    widthMm: 215.5,
    depthMm: 5.1,
    steadyWatts: 15.0,
    peakWatts: 30.0,
    standardEnclosureClass: false,
    compatibilityNote:
      '13" OLED M4 chassis requires an oversized 5.1 mm shimmed bezel and 802.3at PoE+.',
  },
  {
    id: "ipad-mini",
    name: 'iPad mini (6th Gen / A17 Pro · 8.3")',
    shortName: "iPad mini",
    displayLabel: '8.3"',
    connector: "USB-C",
    heightMm: 195.4,
    widthMm: 134.8,
    depthMm: 6.3,
    steadyWatts: 7.0,
    peakWatts: 15.0,
    standardEnclosureClass: false,
    compatibilityNote:
      'Compact 8.3" bezel required; verify 90° USB-C bend radius inside narrow mullion cavities.',
  },
  {
    id: "ipad-9",
    name: 'iPad (9th Gen · 10.2" Lightning)',
    shortName: "iPad 9th Gen",
    displayLabel: '10.2"',
    connector: "Lightning",
    heightMm: 250.6,
    widthMm: 174.1,
    depthMm: 7.5,
    steadyWatts: 9.0,
    peakWatts: 18.0,
    standardEnclosureClass: false,
    compatibilityNote:
      "Legacy Lightning chassis requires a Home-button bezel cutout and MFi PoE splitter relief.",
  },
];

export interface SchedulingPlatformSpec {
  id: SchedulingPlatform;
  label: string;
  brightnessMultiplier: number;
}

export const SCHEDULING_PLATFORMS: readonly SchedulingPlatformSpec[] = [
  { id: "zoom-rooms", label: "Zoom Rooms", brightnessMultiplier: 1.05 },
  { id: "robin", label: "Robin", brightnessMultiplier: 1.0 },
  { id: "envoy", label: "Envoy", brightnessMultiplier: 1.0 },
  { id: "teams-web", label: "Teams / Web", brightnessMultiplier: 1.08 },
  { id: "kiosk", label: "Kiosk", brightnessMultiplier: 1.1 },
];

export interface MountingSurfaceSpec {
  id: MountingSurface;
  label: string;
  recommendedMaterialId: EnclosureMaterialId;
  shortMaterialLabel: string;
  hdtCelsius: number;
  materialTitle: string;
  hardwareNote: string;
  requiresUvAsa: boolean;
}

export const MOUNTING_SURFACES: readonly MountingSurfaceSpec[] = [
  {
    id: "drywall-1gang",
    label: "Drywall / 1-Gang Box",
    recommendedMaterialId: "petg-cf",
    shortMaterialLabel: "PETG-CF",
    hdtCelsius: 80,
    materialTitle: "PETG-CF Matte Black (~80°C HDT)",
    hardwareNote:
      "Mounts flush over a standard 1-gang junction box or drywall anchors with a concealed 90° USB-C channel.",
    requiresUvAsa: false,
  },
  {
    id: "glass-mullion",
    label: "Aluminum Glass Mullion",
    recommendedMaterialId: "petg-cf",
    shortMaterialLabel: "PETG-CF",
    hdtCelsius: 80,
    materialTitle: "PETG-CF Matte Black + 3M VHB Mullion Plate",
    hardwareNote:
      "Uses a narrow aluminum glass-mullion adapter plate with acrylic VHB tape (clean with IPA, allow 24-hr bond cure).",
    requiresUvAsa: false,
  },
  {
    id: "sunlit-storefront",
    label: "Sun-Exposed Storefront Glass",
    recommendedMaterialId: "asa",
    shortMaterialLabel: "UV-ASA",
    hdtCelsius: 95,
    materialTitle: "UV-Stable ASA Matte Black (~95°C HDT)",
    hardwareNote:
      "Thermal & UV warning: upgrade enclosures mounted behind sunlit glass from PETG-CF to UV-stable ASA (~95°C HDT) to prevent solar creep, yellowing, and warp.",
    requiresUvAsa: true,
  },
];

export interface PoeStandardSpec {
  id: PoeStandardId;
  label: string;
  shortLabel: string;
  pseSourceWatts: number;
  delivered100mWatts: number;
  deliveredUnder50mWatts: number;
  splitterEfficiency: number;
}

export const POE_STANDARDS: Record<PoeStandardId, PoeStandardSpec> = {
  "802.3af": {
    id: "802.3af",
    label: "802.3af PoE (15.4W)",
    shortLabel: "802.3af (15.4W)",
    pseSourceWatts: 15.4,
    delivered100mWatts: 12.95,
    deliveredUnder50mWatts: 14.1,
    splitterEfficiency: 0.88,
  },
  "802.3at": {
    id: "802.3at",
    label: "802.3at PoE+ (30W)",
    shortLabel: "802.3at PoE+ (30W)",
    pseSourceWatts: 30.0,
    delivered100mWatts: 25.5,
    deliveredUnder50mWatts: 27.7,
    splitterEfficiency: 0.88,
  },
  "poe-plus-injectors": {
    id: "poe-plus-injectors",
    label: "802.3at Midspan Injectors (30W)",
    shortLabel: "802.3at Midspan Injector (30W)",
    pseSourceWatts: 30.0,
    delivered100mWatts: 25.5,
    deliveredUnder50mWatts: 27.7,
    splitterEfficiency: 0.88,
  },
};

export const SWITCH_HEADROOM_FACTOR = 1.2;
export const DEFAULT_PLANNER_INPUT: IpadPoePlannerInput = {
  ipadId: "ipad-10-a16",
  rooms: 4,
  platform: "zoom-rooms",
  surface: "glass-mullion",
  poeStandard: "802.3at",
  cableRun: "50-to-100m",
};

export interface IpadPoePlannerInput {
  ipadId: IpadModelId;
  rooms: number;
  platform: SchedulingPlatform;
  surface: MountingSurface;
  poeStandard: PoeStandardId;
  cableRun: CableRunLength;
}

export interface IpadPoeEvaluation {
  ipad: IpadModelSpec;
  rooms: number;
  platformId: SchedulingPlatform;
  platformLabel: string;
  surfaceSpec: MountingSurfaceSpec;
  poeSpec: PoeStandardSpec;
  cableRun: CableRunLength;
  deliveredAtPdWatts: number;
  usableUsbCWatts: number;
  ipadSteadyWatts: number;
  ipadPeakWatts: number;
  switchDrawPerPortWatts: number;
  totalSwitchBudgetWatts: number;
  recommendedSwitchBudgetWithHeadroomWatts: number;
  recommendedSwitchTier: string;
  hasUndervoltageWarning: boolean;
  hasThermalUvWarning: boolean;
  poeStatusHeadline: string;
  poeStatusDetail: string;
  splitterRecommendation: string;
  specSummary: string;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Clamp and validate untrusted room counts (including NaN, Infinity, or non-numeric input).
 */
export function sanitizeRoomCount(raw: unknown): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return 1;
  return Math.max(1, Math.min(50, Math.floor(num)));
}

/**
 * Safely parse planner state from a URL query string without prototype pollution.
 */
export function parseIpadPoeSearchParams(search: string): IpadPoePlannerInput {
  const next: IpadPoePlannerInput = { ...DEFAULT_PLANNER_INPUT };
  try {
    const p = new URLSearchParams(search);
    const model = p.get("ipad");
    if (model && IPAD_MODELS.some((m) => m.id === model)) {
      next.ipadId = model as IpadModelId;
    }
    const rawRooms = p.get("rooms");
    if (rawRooms !== null) {
      const r = Number(rawRooms);
      if (Number.isFinite(r) && r >= 1 && r <= 50) {
        next.rooms = Math.floor(r);
      }
    }
    const plat = p.get("platform");
    if (plat && SCHEDULING_PLATFORMS.some((x) => x.id === plat)) {
      next.platform = plat as SchedulingPlatform;
    }
    const surf = p.get("surface");
    if (surf && MOUNTING_SURFACES.some((x) => x.id === surf)) {
      next.surface = surf as MountingSurface;
    }
    const poe = p.get("poe");
    if (poe && Object.hasOwn(POE_STANDARDS, poe)) {
      next.poeStandard = poe as PoeStandardId;
    }
    const run = p.get("run");
    if (run === "under-50m" || run === "50-to-100m") {
      next.cableRun = run;
    }
  } catch {
    return { ...DEFAULT_PLANNER_INPUT };
  }
  return next;
}

export function buildIpadPoeSearchParams(
  opts: IpadPoePlannerInput,
): URLSearchParams {
  const p = new URLSearchParams();
  p.set("ipad", opts.ipadId);
  p.set("rooms", String(sanitizeRoomCount(opts.rooms)));
  p.set("platform", opts.platform);
  p.set("surface", opts.surface);
  p.set("poe", opts.poeStandard);
  p.set("run", opts.cableRun);
  return p;
}

export function recommendSwitchTier(
  requiredBudgetWatts: number,
  portsNeeded: number,
  poeStandard: PoeStandardId,
): string {
  if (poeStandard === "poe-plus-injectors") {
    return `${portsNeeded}× single-port 802.3at (30W) midspan injectors`;
  }
  if (portsNeeded <= 8 && requiredBudgetWatts <= 120) {
    return "8-port PoE+ switch (≥120W PSU)";
  }
  if (portsNeeded <= 16 && requiredBudgetWatts <= 240) {
    return "16-port PoE+ switch (≥240W PSU)";
  }
  if (portsNeeded <= 24 && requiredBudgetWatts <= 370) {
    return "24-port PoE+ switch (≥370W PSU)";
  }
  if (portsNeeded <= 48 && requiredBudgetWatts <= 740) {
    return "48-port PoE+ switch (≥740W PSU)";
  }
  const switches = Math.ceil(Math.max(portsNeeded / 24, requiredBudgetWatts / 370));
  return `${switches}× 24-port PoE+ switches (≥370W PSU ea.)`;
}

export function evaluateIpadPoePlan(
  input: IpadPoePlannerInput,
): IpadPoeEvaluation {
  const ipad =
    IPAD_MODELS.find((m) => m.id === input.ipadId) ?? IPAD_MODELS[0];
  const rooms = sanitizeRoomCount(input.rooms);
  const platformSpec =
    SCHEDULING_PLATFORMS.find((p) => p.id === input.platform) ??
    SCHEDULING_PLATFORMS[0];
  const surfaceSpec =
    MOUNTING_SURFACES.find((s) => s.id === input.surface) ??
    MOUNTING_SURFACES[0];
  const poeSpec = Object.hasOwn(POE_STANDARDS, input.poeStandard)
    ? POE_STANDARDS[input.poeStandard]
    : POE_STANDARDS["802.3at"];
  const cableRun: CableRunLength =
    input.cableRun === "under-50m" ? "under-50m" : "50-to-100m";

  const deliveredAtPdWatts =
    cableRun === "under-50m"
      ? poeSpec.deliveredUnder50mWatts
      : poeSpec.delivered100mWatts;
  const usableUsbCWatts = round1(
    deliveredAtPdWatts * poeSpec.splitterEfficiency,
  );

  const ipadSteadyWatts = round1(
    ipad.steadyWatts * platformSpec.brightnessMultiplier,
  );
  const ipadPeakWatts = ipad.peakWatts;

  const switchDrawPerPortWatts = poeSpec.pseSourceWatts;
  const totalSwitchBudgetWatts = round1(switchDrawPerPortWatts * rooms);
  const recommendedSwitchBudgetWithHeadroomWatts = Math.ceil(
    totalSwitchBudgetWatts * SWITCH_HEADROOM_FACTOR,
  );
  const recommendedSwitchTier = recommendSwitchTier(
    recommendedSwitchBudgetWithHeadroomWatts,
    rooms,
    poeSpec.id,
  );

  const is8023af = poeSpec.id === "802.3af";
  const hasUndervoltageWarning =
    is8023af || usableUsbCWatts < ipadPeakWatts * 0.72;
  const hasThermalUvWarning = surfaceSpec.requiresUvAsa;

  const runLabel = cableRun === "under-50m" ? "<50 m" : "50–100 m";
  let poeStatusHeadline: string;
  let poeStatusDetail: string;

  if (is8023af) {
    poeStatusHeadline =
      '"Not Charging" Risk on 802.3af — Upgrade to 802.3at PoE+ Recommended';
    poeStatusDetail = `802.3af provides 15.4W at the switch (${deliveredAtPdWatts}W over ${runLabel} Cat6, ~${usableUsbCWatts}W USB-C after ${Math.round(poeSpec.splitterEfficiency * 100)}% splitter efficiency). Under 24/7 ${platformSpec.label} display load (up to ${ipadPeakWatts}W charging peak), ${ipad.shortName} may display "Not Charging" or slowly drain. Use 802.3at PoE+ (30W PSE / 25.5W PD) + a 90° USB-C PD splitter.`;
  } else if (hasUndervoltageWarning) {
    poeStatusHeadline = `Marginal PD Margin (~${usableUsbCWatts}W USB-C PD vs ${ipadPeakWatts}W peak)`;
    poeStatusDetail = `${poeSpec.label} delivers ${deliveredAtPdWatts}W at the wall (${runLabel} Cat6) and ~${usableUsbCWatts}W after splitter loss, which falls below 72% of ${ipad.shortName}'s ${ipadPeakWatts}W peak charging draw.`;
  } else {
    poeStatusHeadline = `802.3at PoE+ Ready (~${usableUsbCWatts}W USB-C PD delivered)`;
    poeStatusDetail = `${poeSpec.label} delivers ${deliveredAtPdWatts}W at the wall (${runLabel} Cat6) and ~${usableUsbCWatts}W after ${Math.round(poeSpec.splitterEfficiency * 100)}% splitter efficiency—sustaining 24/7 ${platformSpec.label} kiosks and keeping ${ipad.shortName} charged at 100%.`;
  }

  const splitterRecommendation =
    ipad.connector === "USB-C"
      ? "IEEE 802.3at PoE+ Gigabit splitter with 90° right-angle USB-C PD (5V/9V/12V/15V) output inside a 1-gang box or mullion raceway."
      : "IEEE 802.3at PoE+ splitter with 90° MFi Lightning + Ethernet data adapter (for legacy iPad 9th Gen).";

  const specSummary = [
    `iPad PoE Deployment: ${rooms}× ${ipad.name} (${ipad.heightMm}×${ipad.widthMm}×${ipad.depthMm} mm)`,
    `Platform: ${platformSpec.label}`,
    `Surface: ${surfaceSpec.label} (${surfaceSpec.materialTitle})`,
    `PoE: ${poeSpec.label} (${runLabel} Cat6 · ${deliveredAtPdWatts}W @ wall · ~${usableUsbCWatts}W USB-C PD · ${recommendedSwitchBudgetWithHeadroomWatts}W switch pool w/ 20% headroom)`,
    `Hardware Target: ${recommendedSwitchTier}`,
  ].join(" | ");

  return {
    ipad,
    rooms,
    platformId: platformSpec.id,
    platformLabel: platformSpec.label,
    surfaceSpec,
    poeSpec,
    cableRun,
    deliveredAtPdWatts,
    usableUsbCWatts,
    ipadSteadyWatts,
    ipadPeakWatts,
    switchDrawPerPortWatts,
    totalSwitchBudgetWatts,
    recommendedSwitchBudgetWithHeadroomWatts,
    recommendedSwitchTier,
    hasUndervoltageWarning,
    hasThermalUvWarning,
    poeStatusHeadline,
    poeStatusDetail,
    splitterRecommendation,
    specSummary,
  };
}
