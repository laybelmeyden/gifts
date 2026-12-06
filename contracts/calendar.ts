export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || '♥';
}

export function eventsOnDay<T extends { date: string | null }>(items: T[], iso: string) {
  return items.filter((item) => item.date === iso);
}

export function upcomingEvents<T extends { date: string | null; daysLeft: number | null }>(items: T[]) {
  return items
    .filter((item) => item.date !== null && item.daysLeft !== null && item.daysLeft >= 0)
    .slice()
    .sort((a, b) => (a.daysLeft as number) - (b.daysLeft as number));
}
