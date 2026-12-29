import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Minus,
  Plus,
  ShieldCheck,
  Sun,
  Zap,
} from "lucide-react";
import {
  DEFAULT_PLANNER_INPUT,
  IPAD_MODELS,
  MOUNTING_SURFACES,
  POE_STANDARDS,
  SCHEDULING_PLATFORMS,
  buildIpadPoeSearchParams,
  evaluateIpadPoePlan,
  parseIpadPoeSearchParams,
  type CableRunLength,
  type IpadModelId,
  type MountingSurface,
  type PoeStandardId,
  type SchedulingPlatform,
} from "../lib/ipad-poe";
import { ToolShareBar, copyTextWithFallback } from "./ToolShareBar";

const ROLLOUT_PRESETS = [1, 4, 8, 12, 24, 48] as const;

export function IpadPoePlanner() {
  const [ipadId, setIpadId] = useState<IpadModelId>(DEFAULT_PLANNER_INPUT.ipadId);
  const [rooms, setRooms] = useState<number>(DEFAULT_PLANNER_INPUT.rooms);
  const [platform, setPlatform] = useState<SchedulingPlatform>(
    DEFAULT_PLANNER_INPUT.platform,
  );
  const [surface, setSurface] = useState<MountingSurface>(
    DEFAULT_PLANNER_INPUT.surface,
  );
  const [poeStandard, setPoeStandard] = useState<PoeStandardId>(
    DEFAULT_PLANNER_INPUT.poeStandard,
  );
  const [cableRun, setCableRun] = useState<CableRunLength>(
    DEFAULT_PLANNER_INPUT.cableRun,
  );
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [hydratedFromUrl, setHydratedFromUrl] = useState(false);

  // One-shot URL query hydration with prototype-pollution safety
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        const parsed = parseIpadPoeSearchParams(window.location.search);
        setIpadId(parsed.ipadId);
        setRooms(parsed.rooms);
        setPlatform(parsed.platform);
        setSurface(parsed.surface);
        setPoeStandard(parsed.poeStandard);
        setCableRun(parsed.cableRun);
      } catch {
        // Ignore malformed query params
      } finally {
        if (!cancelled) setHydratedFromUrl(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const shareQueryString = useMemo(
    () =>
      buildIpadPoeSearchParams({
        ipadId,
        rooms,
        platform,
        surface,
        poeStandard,
        cableRun,
      }).toString(),
    [ipadId, rooms, platform, surface, poeStandard, cableRun],
  );

  const shareUrl = useMemo(() => {
    const base =
      typeof window !== "undefined"
        ? `${window.location.origin}${window.location.pathname}`
        : "https://bayproto.com/tools/ipad-poe-planner";
    return `${base}?${shareQueryString}`;
  }, [shareQueryString]);

  useEffect(() => {
    if (!hydratedFromUrl) return;
    try {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}?${shareQueryString}`,
      );
    } catch {
      // Ignore history errors
    }
  }, [hydratedFromUrl, shareQueryString]);

  const plan = useMemo(
    () =>
      evaluateIpadPoePlan({
        ipadId,
        rooms,
        platform,
        surface,
        poeStandard,
        cableRun,
      }),
    [ipadId, rooms, platform, surface, poeStandard, cableRun],
  );

  const rolloutRows = useMemo(() => {
    return ROLLOUT_PRESETS.map((count) => {
      const afPlan = evaluateIpadPoePlan({
        ipadId,
        rooms: count,
        platform,
        surface,
        poeStandard: "802.3af",
        cableRun,
      });
      const atPlan = evaluateIpadPoePlan({
        ipadId,
        rooms: count,
        platform,
        surface,
        poeStandard: poeStandard === "802.3af" ? "802.3at" : poeStandard,
        cableRun,
      });
      return {
        rooms: count,
        afPoolW: afPlan.recommendedSwitchBudgetWithHeadroomWatts,
        atPoolW: atPlan.recommendedSwitchBudgetWithHeadroomWatts,
        switchTier: atPlan.recommendedSwitchTier,
        isCurrent: count === plan.rooms,
      };
    });
  }, [ipadId, platform, surface, poeStandard, cableRun, plan.rooms]);

  const handleCopySummary = async () => {
    const text = [plan.specSummary, `Share Link: ${shareUrl}`].join("\n");
    const ok = await copyTextWithFallback(text);
    if (ok) {
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    }
  };

  const sharePayload = useMemo(() => {
    const statusShort = plan.hasUndervoltageWarning
      ? '"Not Charging" Warning'
      : `${plan.recommendedSwitchBudgetWithHeadroomWatts}W PoE+ Ready`;
    const shareTitle = `${plan.rooms}× ${plan.ipad.shortName} (${plan.platformLabel}) on ${plan.poeSpec.shortLabel} → ${statusShort}`;
    const runLabel = plan.cableRun === "under-50m" ? "<50 m" : "50–100 m";
    const shareSummary = `${plan.poeStatusHeadline}. ${plan.recommendedSwitchBudgetWithHeadroomWatts}W switch pool (${plan.totalSwitchBudgetWatts}W + 20% headroom) · ~${plan.usableUsbCWatts}W USB-C PD delivered · ${plan.surfaceSpec.materialTitle} · ${plan.recommendedSwitchTier}.`;
    const markdownSnippet = [
      `**${shareTitle}**`,
      `- Deployment: ${plan.rooms}× ${plan.ipad.name} · ${plan.platformLabel} · ${plan.surfaceSpec.label}`,
      `- PoE Standard: ${plan.poeSpec.label} (${runLabel} Cat6) → ${plan.deliveredAtPdWatts}W @ wall (~${plan.usableUsbCWatts}W USB-C PD)`,
      `- Switch Pool (w/ 20% headroom): ${plan.recommendedSwitchBudgetWithHeadroomWatts}W (${plan.totalSwitchBudgetWatts}W base)`,
      `- Suggested Hardware: ${plan.recommendedSwitchTier}`,
      `- Enclosure Polymer: ${plan.surfaceSpec.materialTitle}`,
      `- Interactive Spec: [iPad PoE Power Budget & Glass-Mullion Planner](${shareUrl})`,
    ].join("\n");
    const emailBody = `${shareTitle}\n\n${shareSummary}\n\nInteractive PoE budget & wiring schematic:\n${shareUrl}`;
    return {
      shareTitle,
      shareSummary,
      markdownSnippet,
      emailSubject: shareTitle,
      emailBody,
    };
  }, [plan, shareUrl]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Planner Inputs */}
        <div className="min-w-0 space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">
                1. Conference Room &amp; Tablet Inputs
              </h2>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-mono text-xs font-medium text-slate-700 transition hover:border-cyan-500 hover:bg-white"
              >
                {copiedSummary ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied Spec
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-500" />
                    Copy Spec Summary
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {/* iPad Model */}
              <div>
                <label
                  htmlFor="poe-ipad-model"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  Apple iPad Model
                </label>
                <select
                  id="poe-ipad-model"
                  value={ipadId}
                  onChange={(e) => setIpadId(e.target.value as IpadModelId)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-500/20"
                >
                  {IPAD_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.heightMm}×{m.widthMm}×{m.depthMm} mm)
                    </option>
                  ))}
                </select>
                <p className="mt-1 font-mono text-[11px] text-slate-500">
                  {plan.ipad.compatibilityNote}
                </p>
              </div>

              {/* Room Count Slider + Stepper */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="poe-rooms-input"
                    className="text-xs font-semibold uppercase tracking-wide text-slate-600"
                  >
                    Room / Door Count
                  </label>
                  <span className="shrink-0 whitespace-nowrap rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-800">
                    {plan.rooms} {plan.rooms === 1 ? "drop" : "drops"} ·{" "}
                    {plan.recommendedSwitchBudgetWithHeadroomWatts}W pool
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    type="range"
                    min={1}
                    max={50}
                    value={rooms}
                    aria-label="Room count slider"
                    onChange={(e) => setRooms(Number(e.target.value) || 1)}
                    className="h-2 min-w-0 flex-1 cursor-pointer accent-cyan-600"
                  />
                  <div className="flex shrink-0 items-center rounded-lg border border-slate-300 bg-white">
                    <button
                      type="button"
                      onClick={() => setRooms((r) => Math.max(1, r - 1))}
                      aria-label="Decrease rooms"
                      className="px-2 py-1.5 text-slate-600 hover:bg-slate-100"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <input
                      id="poe-rooms-input"
                      type="number"
                      min={1}
                      max={50}
                      value={rooms}
                      onChange={(e) =>
                        setRooms(
                          Math.max(1, Math.min(50, Number(e.target.value) || 1)),
                        )
                      }
                      className="w-12 border-x border-slate-200 py-1 text-center font-mono text-sm font-bold text-slate-900 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setRooms((r) => Math.min(50, r + 1))}
                      aria-label="Increase rooms"
                      className="px-2 py-1.5 text-slate-600 hover:bg-slate-100"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Scheduling Platform */}
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Scheduling / Kiosk Platform
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {SCHEDULING_PLATFORMS.map((plat) => {
                    const active = platform === plat.id;
                    return (
                      <button
                        key={plat.id}
                        type="button"
                        onClick={() => setPlatform(plat.id)}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                          active
                            ? "border-cyan-600 bg-cyan-600 text-white"
                            : "border-slate-300 bg-white text-slate-700 hover:border-cyan-500"
                        }`}
                      >
                        {plat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mounting Surface */}
              <div>
                <label
                  htmlFor="poe-surface-select"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  Mounting Surface &amp; Environment
                </label>
                <select
                  id="poe-surface-select"
                  value={surface}
                  onChange={(e) =>
                    setSurface(e.target.value as MountingSurface)
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-cyan-600 focus:ring-2 focus:ring-cyan-500/20"
                >
                  {MOUNTING_SURFACES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Switch PoE Standard */}
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Switch / Injector PoE Standard
                </span>
                <div className="mt-1.5 grid grid-cols-1 gap-2">
                  {(Object.keys(POE_STANDARDS) as PoeStandardId[]).map((id) => {
                    const spec = POE_STANDARDS[id];
                    const active = poeStandard === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPoeStandard(id)}
                        className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-semibold transition ${
                          active
                            ? "border-cyan-600 bg-cyan-50 text-cyan-950"
                            : "border-slate-300 bg-white text-slate-700 hover:border-cyan-500"
                        }`}
                      >
                        <span>{spec.label}</span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {spec.delivered100mWatts}W @ 100 m
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cat6 Run Length */}
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Cat6 / Cat6A Cable Run Length
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCableRun("under-50m")}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      cableRun === "under-50m"
                        ? "border-cyan-600 bg-cyan-600 text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:border-cyan-500"
                    }`}
                  >
                    &lt; 50 m (Short Run)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCableRun("50-to-100m")}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      cableRun === "50-to-100m"
                        ? "border-cyan-600 bg-cyan-600 text-white"
                        : "border-slate-300 bg-white text-slate-700 hover:border-cyan-500"
                    }`}
                  >
                    50–100 m (Max Spec)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Power Budget, Material Spec, SVG Schematic & Rollout Scaling */}
        <div className="min-w-0 space-y-5 lg:col-span-7">
          {/* PoE Status & Warning Banner */}
          <div
            data-testid="poe-status-banner"
            className={`rounded-2xl border p-5 shadow-sm ${
              plan.hasUndervoltageWarning
                ? "border-rose-200 bg-rose-50"
                : "border-emerald-200 bg-emerald-50"
            }`}
          >
            <div className="flex items-start gap-3">
              {plan.hasUndervoltageWarning ? (
                <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider ${
                      plan.hasUndervoltageWarning
                        ? "bg-rose-600 text-white"
                        : "bg-emerald-600 text-white"
                    }`}
                  >
                    {plan.hasUndervoltageWarning
                      ? '"Not Charging" Warning'
                      : "PoE+ Budget Verified"}
                  </span>
                  <span className="font-mono text-xs text-slate-600">
                    {plan.rooms}× {plan.ipad.shortName} · {plan.platformLabel}
                  </span>
                </div>
                <h2
                  className={`mt-1.5 text-lg font-bold ${
                    plan.hasUndervoltageWarning
                      ? "text-rose-950"
                      : "text-emerald-950"
                  }`}
                >
                  {plan.poeStatusHeadline}
                </h2>
                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    plan.hasUndervoltageWarning
                      ? "text-rose-900"
                      : "text-emerald-900"
                  }`}
                >
                  {plan.poeStatusDetail}
                </p>
              </div>
            </div>

            {/* 4 Key Telemetry Cards */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-900/10 bg-white p-3">
                <p className="font-mono text-[10px] uppercase text-slate-500">
                  Delivered @ Wall
                </p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {plan.deliveredAtPdWatts}W
                </p>
                <p className="text-[11px] text-slate-500">
                  ~{plan.usableUsbCWatts}W USB-C PD
                </p>
              </div>
              <div className="rounded-xl border border-slate-900/10 bg-white p-3">
                <p className="font-mono text-[10px] uppercase text-slate-500">
                  iPad Draw (24/7)
                </p>
                <p className="mt-1 font-mono text-lg font-bold text-slate-900">
                  {plan.ipadSteadyWatts}W
                </p>
                <p className="text-[11px] text-slate-500">
                  Up to {plan.ipadPeakWatts}W peak
                </p>
              </div>
              <div className="rounded-xl border border-slate-900/10 bg-white p-3">
                <p className="font-mono text-[10px] uppercase text-slate-500">
                  Switch PoE Pool
                </p>
                <p
                  data-testid="poe-switch-budget"
                  className="mt-1 font-mono text-lg font-bold text-slate-900"
                >
                  {plan.recommendedSwitchBudgetWithHeadroomWatts}W
                </p>
                <p className="text-[11px] text-slate-500">
                  {plan.totalSwitchBudgetWatts}W + 20% headroom
                </p>
              </div>
              <div className="rounded-xl border border-slate-900/10 bg-white p-3">
                <p className="font-mono text-[10px] uppercase text-slate-500">
                  Enclosure Spec
                </p>
                <p
                  data-testid="poe-polymer-spec"
                  className={`mt-1 font-mono text-lg font-bold ${
                    plan.hasThermalUvWarning ? "text-amber-700" : "text-cyan-700"
                  }`}
                >
                  {plan.surfaceSpec.shortMaterialLabel}
                </p>
                <p className="text-[11px] text-slate-500">
                  ~{plan.surfaceSpec.hdtCelsius}°C HDT rating
                </p>
              </div>
            </div>

            <ToolShareBar
              shareUrl={shareUrl}
              shareTitle={sharePayload.shareTitle}
              shareSummary={sharePayload.shareSummary}
              markdownSnippet={sharePayload.markdownSnippet}
              emailSubject={sharePayload.emailSubject}
              emailBody={sharePayload.emailBody}
            />
          </div>

          {/* Material & Hardware Recommendation */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div
              data-testid="poe-material-card"
              className={`rounded-2xl border p-4 shadow-sm ${
                plan.hasThermalUvWarning
                  ? "border-amber-300 bg-amber-50/70"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex items-center gap-2">
                {plan.hasThermalUvWarning ? (
                  <Sun className="h-4 w-4 text-amber-600" />
                ) : (
                  <ShieldCheck className="h-4 w-4 text-cyan-600" />
                )}
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                  {plan.hasThermalUvWarning
                    ? "UV & Solar Thermal Warning"
                    : "Recommended Enclosure Polymer"}
                </p>
              </div>
              <p className="mt-1.5 text-sm font-bold text-slate-900">
                {plan.surfaceSpec.materialTitle}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {plan.surfaceSpec.hardwareNote}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-cyan-600" />
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                  90° PoE Splitter &amp; Raceway Spec
                </p>
              </div>
              <p className="mt-1.5 text-sm font-bold text-slate-900">
                24 mm Slim Profile · Concealed Channel
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {plan.splitterRecommendation}
              </p>
            </div>
          </div>

          {/* PoE Wiring Chain & 24 mm Wall Profile SVG */}
          <div className="rounded-2xl border border-slate-800 bg-[#0b1117] p-4 text-slate-100 shadow-sm sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                  PoE Wiring Chain &amp; 24 mm Wall / Mullion Profile
                </p>
                <p className="text-xs text-slate-400">
                  End-to-end IEEE power budget &amp; recessed 90°{" "}
                  {plan.ipad.connector} channel
                </p>
              </div>
              <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-300">
                {Math.round(plan.ipad.heightMm + 16)} ×{" "}
                {Math.round(plan.ipad.widthMm + 16)} × 24 mm ref bezel
              </span>
            </div>

            <div className="mt-3 w-full overflow-hidden rounded-xl border border-slate-800 bg-[#070b10] p-2">
              <svg
                viewBox="0 0 640 220"
                className="h-auto w-full"
                role="img"
                aria-label="PoE wiring chain and 24 mm wall profile schematic"
              >
                <defs>
                  <pattern
                    id="grid-poe"
                    width="20"
                    height="20"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 20 0 L 0 0 0 20"
                      fill="none"
                      stroke="rgba(6,182,212,0.08)"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="640" height="220" fill="url(#grid-poe)" />

                {/* Node 1: PoE Switch */}
                <rect
                  x="22"
                  y="24"
                  width="130"
                  height="56"
                  rx="6"
                  fill="#0f172a"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                />
                <text
                  x="87"
                  y="45"
                  textAnchor="middle"
                  fill="#7dd3fc"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {poeStandard === "poe-plus-injectors"
                    ? "802.3at INJECTOR"
                    : "POE SWITCH"}
                </text>
                <text
                  x="87"
                  y="63"
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="12"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {plan.poeSpec.pseSourceWatts}W / port
                </text>

                {/* Cat6 Link */}
                <line
                  x1="152"
                  y1="52"
                  x2="234"
                  y2="52"
                  stroke={plan.hasUndervoltageWarning ? "#fb7185" : "#22d3ee"}
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <text
                  x="193"
                  y="42"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {plan.cableRun === "under-50m" ? "<50m Cat6" : "50-100m Cat6"}
                </text>

                {/* Node 2: 90° PoE Splitter */}
                <rect
                  x="234"
                  y="24"
                  width="150"
                  height="56"
                  rx="6"
                  fill="#0f172a"
                  stroke="#fbbf24"
                  strokeWidth="1.5"
                />
                <text
                  x="309"
                  y="45"
                  textAnchor="middle"
                  fill="#fcd34d"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  90° PD SPLITTER
                </text>
                <text
                  x="309"
                  y="63"
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {plan.deliveredAtPdWatts}W in → ~{plan.usableUsbCWatts}W
                </text>

                {/* USB-C / Lightning Link */}
                <line
                  x1="384"
                  y1="52"
                  x2="452"
                  y2="52"
                  stroke="#34d399"
                  strokeWidth="2"
                />
                <text
                  x="418"
                  y="42"
                  textAnchor="middle"
                  fill="#6ee7b7"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  90° {plan.ipad.connector}
                </text>

                {/* Node 3: iPad */}
                <rect
                  x="452"
                  y="24"
                  width="166"
                  height="56"
                  rx="6"
                  fill="#0f172a"
                  stroke={plan.hasUndervoltageWarning ? "#fb7185" : "#34d399"}
                  strokeWidth="1.5"
                />
                <text
                  x="535"
                  y="45"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {plan.ipad.shortName.toUpperCase()}
                </text>
                <text
                  x="535"
                  y="63"
                  textAnchor="middle"
                  fill={plan.hasUndervoltageWarning ? "#fda4af" : "#6ee7b7"}
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {plan.ipadSteadyWatts}W avg · {plan.ipadPeakWatts}W peak
                </text>

                {/* Bottom: 24 mm Wall / Mullion Side Section Profile */}
                <line
                  x1="22"
                  y1="100"
                  x2="618"
                  y2="100"
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x="24"
                  y="118"
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  SIDE SECTION ·{" "}
                  {surface === "drywall-1gang"
                    ? "1-GANG DRYWALL BOX"
                    : surface === "sunlit-storefront"
                      ? "SUNLIT STOREFRONT GLASS + UV-ASA"
                      : "ALUMINUM GLASS MULLION + 3M VHB"}
                </text>

                {/* Wall / Mullion substrate */}
                <rect
                  x="70"
                  y="130"
                  width="110"
                  height="70"
                  fill="#1e293b"
                  stroke="#475569"
                  strokeWidth="1.2"
                />
                <text
                  x="125"
                  y="168"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {surface === "drywall-1gang" ? "1-Gang Box" : "Glass Mullion"}
                </text>

                {/* 3M VHB / Backplate */}
                <rect
                  x="180"
                  y="134"
                  width="8"
                  height="62"
                  fill="#f59e0b"
                  fillOpacity="0.85"
                />
                {/* 24 mm Enclosure Bezel */}
                <rect
                  x="188"
                  y="130"
                  width="46"
                  height="70"
                  rx="3"
                  fill="#0e7490"
                  fillOpacity="0.55"
                  stroke="#22d3ee"
                  strokeWidth="1.5"
                />
                {/* iPad inside bezel */}
                <rect
                  x="208"
                  y="138"
                  width="14"
                  height="54"
                  rx="2"
                  fill="#f8fafc"
                />
                {/* Mechanical callouts */}
                <text
                  x="252"
                  y="148"
                  fill="#7dd3fc"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  ← 24 mm total wall projection
                </text>
                <text
                  x="252"
                  y="166"
                  fill="#fcd34d"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  ← Security Torx + M4 brass heat-set inserts
                </text>
                <text
                  x="252"
                  y="184"
                  fill="#6ee7b7"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  ← Concealed 90° {plan.ipad.connector} PoE channel
                </text>
              </svg>
            </div>
          </div>

          {/* Multi-Drop Rollout Scaling Comparison */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Multi-Drop Switch Budget Scaling (802.3af vs. 802.3at PoE+)
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  Includes 20% switch PSU headroom. Active selection:{" "}
                  <strong className="font-mono text-slate-900">
                    {plan.rooms} {plan.rooms === 1 ? "drop" : "drops"} →{" "}
                    {plan.recommendedSwitchTier}
                  </strong>
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-0.5 font-mono text-[11px] font-bold text-slate-700">
                1.2× PSU Factor
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    <th className="py-2 pr-3">Drops</th>
                    <th className="py-2 pr-3">802.3af Pool (+20%)</th>
                    <th className="py-2 pr-3">802.3at Pool (+20%)</th>
                    <th className="py-2">Suggested PoE+ Hardware</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {rolloutRows.map((row) => (
                    <tr
                      key={row.rooms}
                      className={row.isCurrent ? "bg-cyan-50/70 font-semibold" : ""}
                    >
                      <td className="py-2 pr-3 font-mono text-slate-900">
                        {row.rooms} {row.rooms === 1 ? "room" : "rooms"}
                      </td>
                      <td className="py-2 pr-3 font-mono text-rose-700">
                        {row.afPoolW}W
                      </td>
                      <td className="py-2 pr-3 font-mono text-emerald-700">
                        {row.atPoolW}W
                      </td>
                      <td className="py-2 text-slate-700">{row.switchTier}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
