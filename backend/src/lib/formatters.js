const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatDate(date) {
  return dateFormatter.format(date);
}

export function formatTime(date) {
  return timeFormatter.format(date);
}

export function formatDateTimeCompact(date) {
  return `${formatTime(date)} | ${formatDate(date)}`;
}

export function formatSignedQuantity(quantity, unit = "unit") {
  const prefix = quantity > 0 ? "+" : "";
  return `${prefix}${quantity} ${unit}`;
}

export function daysUntil(target, from = new Date()) {
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.ceil((target.getTime() - from.getTime()) / oneDay);
}

export function relativeTimeFrom(date, from = new Date()) {
  const diffMs = from.getTime() - date.getTime();
  const minutes = Math.floor(diffMs / (1000 * 60));

  if (minutes < 1) {
    return "baru saja";
  }

  if (minutes < 60) {
    return `${minutes} mnt lalu`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} jam lalu`;
  }

  const days = Math.floor(hours / 24);
  return `${days} hari lalu`;
}

export function startOfDay(date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

export function endOfDay(date) {
  const value = new Date(date);
  value.setHours(23, 59, 59, 999);
  return value;
}

export function startOfDaysAgo(daysAgo, from = new Date()) {
  const value = startOfDay(from);
  value.setDate(value.getDate() - daysAgo);
  return value;
}
