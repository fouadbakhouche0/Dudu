export function formatDZD(centimes: number, currencyLabel: string): string {
  const value = centimes / 100;
  const hasFraction = centimes % 100 !== 0;
  const nf = new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `${nf.format(value)} ${currencyLabel}`;
}

export function formatPercent(p: number): string {
  return `${Number.isInteger(p) ? p : p.toString().replace(/0+$/, "")}%`;
}
