export type CurrencyCode = "USD" | "INR" | "EUR" | "GBP" | "AUD";

export const CURRENCY_META: Record<CurrencyCode, { symbol: string; rate: number; label: string }> = {
  USD: { symbol: "$", rate: 1, label: "USD ($)" },
  INR: { symbol: "₹", rate: 84.5, label: "INR (₹)" },
  EUR: { symbol: "€", rate: 0.92, label: "EUR (€)" },
  GBP: { symbol: "£", rate: 0.79, label: "GBP (£)" },
  AUD: { symbol: "A$", rate: 1.54, label: "AUD (A$)" },
};

export function formatMoney(usdAmount: number, currency: CurrencyCode = "USD"): string {
  const { symbol, rate } = CURRENCY_META[currency];
  const converted = Math.round(usdAmount * rate);
  return `${symbol}${converted.toLocaleString("en-US")}`;
}
