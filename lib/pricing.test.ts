// Run with:  npx tsx --test src/lib/pricing.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { pricingConfig, type PricingConfig } from "../config/pricing";
import { calculateLine, calculateOrder } from "./pricing";

const clone = (): PricingConfig => JSON.parse(JSON.stringify(pricingConfig));

test("rejects orders below the minimum quantity", () => {
  const r = calculateLine("sophie-noir", 99);
  assert.equal(r.ok, false);
});

test("example from the brief: first product, 100 boxes", () => {
  const r = calculateLine("sophie-noir", 100);
  assert.ok(r.ok);
  assert.equal(r.discountPerUnitC, 150); // 1.50 DZD
  assert.equal(r.grossProfitAfterPerUnitC, 2850); // 28.50 DZD
  assert.equal(r.estimatedGrossProfitAfterC, 285000); // 2,850 DZD
});

test("example from the brief: laundry detergent, 100 boxes", () => {
  const r = calculateLine("vanilla-laundry", 100);
  assert.ok(r.ok);
  assert.equal(r.discountPerUnitC, 175); // 1.75 DZD
  assert.equal(r.grossProfitAfterPerUnitC, 4825); // 48.25 DZD
  assert.equal(r.estimatedGrossProfitAfterC, 482500); // 4,825 DZD
});

test("discount is applied per box, not on an unclear total", () => {
  const r = calculateLine("sophie-noir", 1000);
  assert.ok(r.ok);
  assert.equal(r.discountPerUnitC, 600); // 4% of 150
  assert.equal(r.lineTotalC, (15000 - 600) * 1000);
});

test("no configured tier exceeds the maximum discount cap", () => {
  for (const p of pricingConfig.products) {
    for (const t of p.tiers) {
      const r = calculateLine(p.id, t.minQty);
      assert.ok(r.ok);
      assert.ok(r.appliedPercent <= pricingConfig.maxDiscountPercent + 1e-9);
    }
  }
});

test("discount can never exceed the max discount cap", () => {
  const cfg = clone();
  cfg.maxDiscountPercent = 2;
  const r = calculateLine("sophie-noir", 1000, cfg); // wants 4%
  assert.ok(r.ok);
  assert.equal(r.appliedPercent, 2);
  assert.equal(r.capReason, "max_discount");
});

test("discount can never push gross profit below the owner's minimum", () => {
  const cfg = clone();
  cfg.maxDiscountPercent = 100;
  cfg.minGrossProfitPerUnitDZD = 28.5;
  const r = calculateLine("sophie-noir", 1000, cfg); // wants 6 DZD, only 1.5 allowed
  assert.ok(r.ok);
  assert.equal(r.discountPerUnitC, 150);
  assert.ok(r.grossProfitAfterPerUnitC >= 2850);
  assert.equal(r.capReason, "min_profit");
});

test("every tier respects the minimum profit when it is set", () => {
  const cfg = clone();
  cfg.minGrossProfitPerUnitDZD = 25;
  for (const p of cfg.products) {
    for (const t of p.tiers) {
      const r = calculateLine(p.id, t.minQty, cfg);
      assert.ok(r.ok);
      assert.ok(r.grossProfitAfterPerUnitC >= 2500);
    }
  }
});

test("discount is zero when the minimum profit is above the declared profit", () => {
  const cfg = clone();
  cfg.minGrossProfitPerUnitDZD = 1000;
  const r = calculateLine("vanilla-laundry", 500, cfg);
  assert.ok(r.ok);
  assert.equal(r.discountPerUnitC, 0);
});

test("automatic discounts can be disabled", () => {
  const cfg = clone();
  cfg.autoDiscountEnabled = false;
  const r = calculateLine("sophie-noir", 500, cfg);
  assert.ok(r.ok);
  assert.equal(r.discountPerUnitC, 0);
  assert.equal(r.capReason, "discount_disabled");
});

test("order totals add up", () => {
  const r = calculateOrder([
    { productId: "sophie-noir", qty: 100 },
    { productId: "vanilla-laundry", qty: 100 },
  ]);
  assert.ok(r.ok);
  assert.equal(r.totals.itemsTotalC, 100 * 14850 + 100 * 34825);
  assert.equal(r.totals.discountTotalC, 100 * 150 + 100 * 175);
});
