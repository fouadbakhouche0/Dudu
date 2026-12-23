/**
 * ============================================================
 *  DELIVERY & PAYMENT SETTINGS
 * ============================================================
 *  Do NOT add carrier names, prices or delivery times until a carrier is
 *  verified to serve the destination and to accept the order's weight/quantity.
 */

export const deliveryConfig = {
  /**
   * Fees per wilaya code (DZD) — leave empty until reliable data exists.
   * Example once verified:  "12": { feeDZD: 0, eta: "..." }
   */
  rates: {} as Record<string, { feeDZD: number; eta?: string }>,
  /** Large shipments are always quoted individually. */
  quoteForLargeShipments: true,
};

export const paymentConfig = {
  /**
   * Only enable a method when it is REALLY operational and tested.
   * - baridimob: shows the owner's instructions (no automatic integration).
   * - card: redirect to a hosted checkout page of an approved provider.
   *   Never collect card numbers / CVV / PIN / OTP on this site.
   */
  baridimob: { enabled: false, instructions: "" },
  card: { enabled: false, hostedCheckoutUrl: "" },
};

export type WilayaInfo = { code: string; ar: string; fr: string };

export const wilayas: WilayaInfo[] = [
  ["01", "أدرار", "Adrar"], ["02", "الشلف", "Chlef"], ["03", "الأغواط", "Laghouat"],
  ["04", "أم البواقي", "Oum El Bouaghi"], ["05", "باتنة", "Batna"], ["06", "بجاية", "Béjaïa"],
  ["07", "بسكرة", "Biskra"], ["08", "بشار", "Béchar"], ["09", "البليدة", "Blida"],
  ["10", "البويرة", "Bouira"], ["11", "تمنراست", "Tamanrasset"], ["12", "تبسة", "Tébessa"],
  ["13", "تلمسان", "Tlemcen"], ["14", "تيارت", "Tiaret"], ["15", "تيزي وزو", "Tizi Ouzou"],
  ["16", "الجزائر", "Alger"], ["17", "الجلفة", "Djelfa"], ["18", "جيجل", "Jijel"],
  ["19", "سطيف", "Sétif"], ["20", "سعيدة", "Saïda"], ["21", "سكيكدة", "Skikda"],
  ["22", "سيدي بلعباس", "Sidi Bel Abbès"], ["23", "عنابة", "Annaba"], ["24", "قالمة", "Guelma"],
  ["25", "قسنطينة", "Constantine"], ["26", "المدية", "Médéa"], ["27", "مستغانم", "Mostaganem"],
  ["28", "المسيلة", "M'Sila"], ["29", "معسكر", "Mascara"], ["30", "ورقلة", "Ouargla"],
  ["31", "وهران", "Oran"], ["32", "البيض", "El Bayadh"], ["33", "إليزي", "Illizi"],
  ["34", "برج بوعريريج", "Bordj Bou Arréridj"], ["35", "بومرداس", "Boumerdès"], ["36", "الطارف", "El Tarf"],
  ["37", "تندوف", "Tindouf"], ["38", "تيسمسيلت", "Tissemsilt"], ["39", "الوادي", "El Oued"],
  ["40", "خنشلة", "Khenchela"], ["41", "سوق أهراس", "Souk Ahras"], ["42", "تيبازة", "Tipaza"],
  ["43", "ميلة", "Mila"], ["44", "عين الدفلى", "Aïn Defla"], ["45", "النعامة", "Naâma"],
  ["46", "عين تموشنت", "Aïn Témouchent"], ["47", "غرداية", "Ghardaïa"], ["48", "غليزان", "Relizane"],
  ["49", "المغير", "El M'Ghair"], ["50", "المنيعة", "El Menia"], ["51", "أولاد جلال", "Ouled Djellal"],
  ["52", "برج باجي مختار", "Bordj Badji Mokhtar"], ["53", "بني عباس", "Béni Abbès"], ["54", "تيميمون", "Timimoun"],
  ["55", "تقرت", "Touggourt"], ["56", "جانت", "Djanet"], ["57", "عين صالح", "In Salah"],
  ["58", "عين قزام", "In Guezzam"],
].map(([code, ar, fr]) => ({ code, ar, fr }));
