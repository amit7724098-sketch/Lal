import { DayKey, WeeklyHours } from '../types';

export const ORDERED_DAYS: { key: DayKey; label: string; short: string }[] = [
  { key: 'monday', label: 'Monday', short: 'Mon' },
  { key: 'tuesday', label: 'Tuesday', short: 'Tue' },
  { key: 'wednesday', label: 'Wednesday', short: 'Wed' },
  { key: 'thursday', label: 'Thursday', short: 'Thu' },
  { key: 'friday', label: 'Friday', short: 'Fri' },
  { key: 'saturday', label: 'Saturday', short: 'Sat' },
  { key: 'sunday', label: 'Sunday', short: 'Sun' },
];

const JS_DAY_TO_KEY: DayKey[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function formatTime12h(minutes: number): string {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const m = normalized % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return m === 0 ? `${h12} ${period}` : `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export interface LiveHoursStatus {
  isOpen: boolean;
  todayKey: DayKey;
  activeShiftDayKey: DayKey | null;
  statusText: string;
  detailText: string;
  localTimeFormatted: string;
}

/**
 * Evaluates live Open Now / Closed status using Prayagraj local time (Asia/Kolkata, IST).
 * Accurately handles overnight shifts such as 7:00 PM – 3:00 AM:
 * - On Monday at 1:30 AM IST, Sunday's shift (7 PM–3 AM) is STILL OPEN.
 * - On Tuesday at 1:30 AM IST, Monday was Closed, so the kitchen is CLOSED.
 */
export function getPrayagrajHoursStatus(
  hours: WeeklyHours,
  now: Date = new Date()
): LiveHoursStatus {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const weekdayName = (parts.find((p) => p.type === 'weekday')?.value || 'Monday').toLowerCase() as DayKey;
  let hourNum = parseInt(parts.find((p) => p.type === 'hour')?.value || '0', 10);
  if (hourNum === 24) hourNum = 0;
  const minuteNum = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);
  const currentMinutes = hourNum * 60 + minuteNum;

  const todayIndex = JS_DAY_TO_KEY.indexOf(weekdayName);
  const safeTodayIndex = todayIndex === -1 ? 0 : todayIndex;
  const prevIndex = (safeTodayIndex + 6) % 7;

  const todayKey = JS_DAY_TO_KEY[safeTodayIndex];
  const prevKey = JS_DAY_TO_KEY[prevIndex];

  const localTimeFormatted = formatTime12h(currentMinutes);

  // 1. Check if yesterday's overnight shift extends into right now
  const prevSched = hours[prevKey];
  if (prevSched && !prevSched.closed) {
    const prevOpen = parseMinutes(prevSched.open);
    const prevClose = parseMinutes(prevSched.close);
    if (prevClose <= prevOpen && currentMinutes < prevClose) {
      return {
        isOpen: true,
        todayKey,
        activeShiftDayKey: prevKey,
        statusText: 'Open Now',
        detailText: `Open late until ${formatTime12h(prevClose)} IST`,
        localTimeFormatted,
      };
    }
  }

  // 2. Check today's shift
  const todaySched = hours[todayKey];
  if (todaySched && !todaySched.closed) {
    const openMin = parseMinutes(todaySched.open);
    const closeMin = parseMinutes(todaySched.close);
    const isOvernight = closeMin <= openMin;

    const currentlyInShift = isOvernight
      ? currentMinutes >= openMin
      : currentMinutes >= openMin && currentMinutes < closeMin;

    if (currentlyInShift) {
      return {
        isOpen: true,
        todayKey,
        activeShiftDayKey: todayKey,
        statusText: 'Open Now',
        detailText: `Open until ${formatTime12h(closeMin)}${isOvernight ? ' (late night)' : ''} IST`,
        localTimeFormatted,
      };
    }

    if (currentMinutes < openMin) {
      return {
        isOpen: false,
        todayKey,
        activeShiftDayKey: null,
        statusText: 'Closed Now',
        detailText: `Opens today at ${formatTime12h(openMin)} IST`,
        localTimeFormatted,
      };
    }
  }

  // 3. Otherwise find the next open day
  for (let offset = 1; offset <= 7; offset++) {
    const nextIdx = (safeTodayIndex + offset) % 7;
    const nextKey = JS_DAY_TO_KEY[nextIdx];
    const nextSched = hours[nextKey];
    if (nextSched && !nextSched.closed) {
      const nextDayLabel = ORDERED_DAYS.find((d) => d.key === nextKey)?.label ?? nextKey;
      const dayText = offset === 1 ? 'tomorrow' : nextDayLabel;
      return {
        isOpen: false,
        todayKey,
        activeShiftDayKey: null,
        statusText: 'Closed Now',
        detailText: `Opens ${dayText} at ${formatTime12h(parseMinutes(nextSched.open))} IST`,
        localTimeFormatted,
      };
    }
  }

  return {
    isOpen: false,
    todayKey,
    activeShiftDayKey: null,
    statusText: 'Closed',
    detailText: 'Check back soon for updated hours',
    localTimeFormatted,
  };
}
