/**
 * ============================================================
 *  PRICING SETTINGS — the single place to edit prices & discounts
 * ============================================================
 *  - All money values here are in Algerian Dinar (DZD).
 *  - `grossProfitPerUnitDZD` is the profit the owner DECLARED before any
 *    costs (packaging, shipping, taxes, commissions). It is NOT net profit.
 *  - Discount percentages are applied to the base price of EACH box.
 *
 *  BEFORE GOING LIVE the owner must:
 *   1. Enter real manufacturing / packaging / shipping / commission / tax costs
 *   2. Set `minGrossProfitPerUnitDZD` (the floor the discount may never cross)
 *   3. Set `costsVerified: true`
 *   Until then, margins are NOT guaranteed (a warning shows in /admin).
 *   You can also set `autoDiscountEnabled: false` to disable automatic discounts.
 */

export type DiscountTier = {
  /** inclusive lower bound of the quantity range */
  minQty: number;
  /** percent discount applied to the base price of each box */
  percent: number;
};

export type ProductPricing = {
  id: string;
  basePriceDZD: number;
  grossProfitPerUnitDZD: number;
  tiers: DiscountTier[];
};

export type PricingConfig = {
  currency: "DZD";
  minOrderQty: number;
  autoDiscountEnabled: boolean;
  costsVerified: boolean;
  /** Hard ceiling for any discount, in percent of base price */
  maxDiscountPercent: number;
  /** Minimum gross profit per box that must remain after discount. null = not set yet. */
  minGrossProfitPerUnitDZD: number | null;
  products: ProductPricing[];
};

export const pricingConfig: PricingConfig = {
  currency: "DZD",
  minOrderQty: 100,
  autoDiscountEnabled: true,
  costsVerified: false,
  maxDiscountPercent: 5,
  minGrossProfitPerUnitDZD: null,
  products: [
    {
      id: "sophie-noir",
      basePriceDZD: 150,
      grossProfitPerUnitDZD: 30,
      tiers: [
        { minQty: 100, percent: 1 },
        { minQty: 200, percent: 2 },
        { minQty: 500, percent: 3 },
        { minQty: 1000, percent: 4 },
      ],
    },
    {
      id: "vanilla-laundry",
      basePriceDZD: 350,
      grossProfitPerUnitDZD: 50,
      tiers: [
        { minQty: 100, percent: 0.5 },
        { minQty: 200, percent: 1 },
        { minQty: 500, percent: 1.5 },
        { minQty: 1000, percent: 2 },
      ],
    },
  ],
};
