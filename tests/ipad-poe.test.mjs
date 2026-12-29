import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  IPAD_MODELS,
  POE_STANDARDS,
  evaluateIpadPoePlan,
  parseIpadPoeSearchParams,
  sanitizeRoomCount,
} from "../dist-test/ipad-poe.js";

describe("iPad PoE Power Budget Planner", () => {
  it("contains 7 verified Apple iPad models", () => {
    assert.equal(IPAD_MODELS.length, 7);
    const ids = new Set(IPAD_MODELS.map((m) => m.id));
    assert.equal(ids.size, 7);
    assert.ok(ids.has("ipad-10-a16"));
    assert.ok(ids.has("ipad-pro-13-m4"));
    assert.ok(ids.has("ipad-9"));
  });

  it("warns on IEEE 802.3af for high-draw iPad Pro / USB-C PD loads", () => {
    const plan = evaluateIpadPoePlan({
      ipadId: "ipad-pro-13-m4",
      rooms: 1,
      platform: "zoom-rooms",
      surface: "glass-mullion",
      poeStandard: "802.3af",
      cableRun: "50-to-100m",
    });

    assert.equal(plan.deliveredAtPdWatts, 12.95);
    assert.equal(plan.usableUsbCWatts, 11.4);
    assert.equal(plan.hasUndervoltageWarning, true);
    assert.match(plan.poeStatusHeadline, /Not Charging/i);
    assert.equal(plan.totalSwitchBudgetWatts, 15.4);
    assert.equal(plan.recommendedSwitchBudgetWithHeadroomWatts, 19);
  });

  it("passes IEEE 802.3at PoE+ with 20% switch PSU headroom", () => {
    const plan = evaluateIpadPoePlan({
      ipadId: "ipad-pro-13-m4",
      rooms: 1,
      platform: "kiosk",
      surface: "drywall-1gang",
      poeStandard: "802.3at",
      cableRun: "50-to-100m",
    });

    assert.equal(plan.deliveredAtPdWatts, 25.5);
    assert.equal(plan.usableUsbCWatts, 22.4);
    assert.equal(plan.hasUndervoltageWarning, false);
    assert.equal(plan.totalSwitchBudgetWatts, 30);
    assert.equal(plan.recommendedSwitchBudgetWithHeadroomWatts, 36);
    assert.equal(plan.ipadSteadyWatts, 16.5);
    assert.equal(plan.hasThermalUvWarning, false);
    assert.equal(plan.surfaceSpec.recommendedMaterialId, "petg-cf");
  });

  it("scales multi-drop fleet budgets accurately across 1-50 rooms", () => {
    const plan12 = evaluateIpadPoePlan({
      ipadId: "ipad-10-a16",
      rooms: 12,
      platform: "robin",
      surface: "glass-mullion",
      poeStandard: "802.3at",
      cableRun: "under-50m",
    });
    assert.equal(plan12.deliveredAtPdWatts, 27.7);
    assert.equal(plan12.usableUsbCWatts, 24.4);
    assert.equal(plan12.totalSwitchBudgetWatts, 360);
    assert.equal(plan12.recommendedSwitchBudgetWithHeadroomWatts, 432);
    assert.match(plan12.recommendedSwitchTier, /48-port/i);

    const planClamped = evaluateIpadPoePlan({
      ipadId: "ipad-10-a16",
      rooms: 999,
      platform: "envoy",
      surface: "drywall-1gang",
      poeStandard: "802.3at",
      cableRun: "50-to-100m",
    });
    assert.equal(planClamped.rooms, 50);
    assert.equal(planClamped.totalSwitchBudgetWatts, 1500);
    assert.equal(planClamped.recommendedSwitchBudgetWithHeadroomWatts, 1800);
  });

  it("flags UV-stable ASA thermal warning for sunlit storefront glass", () => {
    const plan = evaluateIpadPoePlan({
      ipadId: "ipad-air-11",
      rooms: 4,
      platform: "teams-web",
      surface: "sunlit-storefront",
      poeStandard: "poe-plus-injectors",
      cableRun: "50-to-100m",
    });

    assert.equal(plan.hasThermalUvWarning, true);
    assert.equal(plan.surfaceSpec.recommendedMaterialId, "asa");
    assert.equal(plan.surfaceSpec.hdtCelsius, 95);
    assert.match(plan.surfaceSpec.materialTitle, /ASA/i);
    assert.match(plan.recommendedSwitchTier, /midspan injectors/i);
  });

  it("defends against prototype pollution and NaN in query params and inputs", () => {
    const parsed = parseIpadPoeSearchParams(
      "?poe=constructor&ipad=constructor&platform=__proto__&surface=toString&rooms=NaN&run=invalid",
    );
    assert.equal(parsed.poeStandard, "802.3at");
    assert.equal(parsed.ipadId, "ipad-10-a16");
    assert.equal(parsed.platform, "zoom-rooms");
    assert.equal(parsed.surface, "glass-mullion");
    assert.equal(parsed.rooms, 4);
    assert.equal(parsed.cableRun, "50-to-100m");

    assert.equal(sanitizeRoomCount("constructor"), 1);
    assert.equal(sanitizeRoomCount(Number.NaN), 1);
    assert.equal(sanitizeRoomCount(Number.POSITIVE_INFINITY), 1);
    assert.equal(sanitizeRoomCount(-5), 1);

    const directUntrusted = evaluateIpadPoePlan({
      ipadId: "constructor",
      rooms: Number.NaN,
      platform: "__proto__",
      surface: "toString",
      poeStandard: "constructor",
      cableRun: "valueOf",
    });
    assert.equal(Object.hasOwn(POE_STANDARDS, directUntrusted.poeSpec.id), true);
    assert.equal(directUntrusted.poeSpec.id, "802.3at");
    assert.equal(directUntrusted.ipad.id, "ipad-10-a16");
    assert.equal(Number.isFinite(directUntrusted.recommendedSwitchBudgetWithHeadroomWatts), true);
    assert.equal(Number.isFinite(directUntrusted.usableUsbCWatts), true);
    assert.equal(directUntrusted.rooms, 1);
  });
});
