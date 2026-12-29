const currencyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

export function hasPrice(value) {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export function formatMoney(value) {
  return currencyFormatter.format(value);
}

export function formatDuration(days) {
  if (days === 1) return "1 сутки";
  if (days >= 2 && days <= 4) return `${days} суток`;
  return `${days} суток`;
}