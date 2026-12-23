/**
 * Product catalogue (display data). Prices live in config/pricing.ts.
 * Product and brand names are NOT translated on purpose.
 * `labelLines` must repeat ONLY text actually printed on the pack — do not
 * add ingredients, benefits or certifications here.
 */
export type CatalogProduct = {
  id: string;
  name: string;
  type: "handwash" | "laundry";
  labelLines: string[];
};

export const catalog: CatalogProduct[] = [
  {
    id: "sophie-noir",
    name: "DuduLuxe Sophie & Noir",
    type: "handwash",
    labelLines: ["PREMIUM HAND WASH", "SOPHIE & NOIR", "300 ml | 10.1 fl.oz."],
  },
  {
    id: "vanilla-laundry",
    name: "DuduLuxe Vanilla",
    type: "laundry",
    labelLines: ["LIQUID DETERGENT", "VANILLA PERFUME", "NET WEIGHT: 3L"],
  },
];
