// Times are minutes after midnight, so 10:00 AM is 600.
export type Slot = { start: number; end: number };

export type Day = { name: string; enabled: boolean; slots: Slot[] };

export type TimeOff = {
  id: string;
  // Dates are "YYYY-MM-DD".
  from: string;
  to: string;
  reason: string;
};

export type Rules = { gap: string; notice: string; window: string };

export type Availability = {
  timezone: string;
  days: Day[];
  timeOff: TimeOff[];
  rules: Rules;
};

export type BookedCall = {
  name: string;
  date: string;
  time: number;
  type: "Voice" | "Video";
};

// A time in a dropdown. "In use" times are inside the day's other hours.
export type TimeOption = { time: number; isDisabled: boolean; isInUse: boolean };

const MINUTES_IN_DAY = 24 * 60;
const TIME_STEP = 30;

// UI only: the calendar treats this as today, so it opens on the month in the
// design, where the sample bookings are. Use the real date once there is an API.
export const DEMO_TODAY = "2026-10-12";

export const TIMEZONES = [
  "Asia/Kolkata (IST)",
  "Asia/Dubai (GST)",
  "Asia/Singapore (SGT)",
  "Europe/London (UK)",
  "America/New_York (ET)",
  "America/Los_Angeles (PT)",
];

export const RULE_FIELDS: {
  key: keyof Rules;
  label: string;
  options: string[];
}[] = [
  {
    key: "gap",
    label: "Break between calls",
    options: ["No break", "5 min", "10 min", "15 min", "30 min", "60 min"],
  },
  {
    key: "notice",
    label: "Notice before a booking",
    options: ["2 hours", "12 hours", "24 hours", "48 hours", "72 hours"],
  },
  {
    key: "window",
    label: "Book up to",
    options: [
      "7 days ahead",
      "14 days ahead",
      "30 days ahead",
      "60 days ahead",
      "90 days ahead",
    ],
  },
];

export const RECOMMENDED_RULES: Rules = {
  gap: "15 min",
  notice: "24 hours",
  window: "30 days ahead",
};

// Used when a day with no hours is switched on.
export const DEFAULT_SLOT: Slot = { start: 600, end: 1080 };

// UI only: the sample data from the design, until there is an API.
export const SAMPLE_AVAILABILITY: Availability = {
  timezone: TIMEZONES[0],
  days: [
    { name: "Monday", enabled: true, slots: [{ start: 600, end: 780 }, { start: 900, end: 1080 }] },
    { name: "Tuesday", enabled: true, slots: [{ start: 600, end: 780 }, { start: 840, end: 1080 }] },
    { name: "Wednesday", enabled: true, slots: [{ start: 600, end: 1080 }] },
    { name: "Thursday", enabled: true, slots: [{ start: 660, end: 780 }, { start: 840, end: 1080 }] },
    { name: "Friday", enabled: true, slots: [{ start: 600, end: 960 }] },
    { name: "Saturday", enabled: true, slots: [{ start: 660, end: 840 }] },
    { name: "Sunday", enabled: false, slots: [] },
  ],
  timeOff: [
    { id: "sample", from: "2026-10-15", to: "2026-10-18", reason: "Travelling" },
  ],
  rules: RECOMMENDED_RULES,
};

// What a new account starts with: no hours on any day.
export const EMPTY_AVAILABILITY: Availability = {
  ...SAMPLE_AVAILABILITY,
  days: SAMPLE_AVAILABILITY.days.map(({ name }) => ({ name, enabled: false, slots: [] })),
  timeOff: [],
};

// Bookings are set up once at least one day has hours.
export const hasBookingHours = ({ days }: Availability) =>
  days.some((day) => day.enabled && day.slots.length > 0);

export const BOOKED_CALLS: BookedCall[] = [
  { name: "Ananya Rao", date: "2026-10-21", time: 1080, type: "Voice" },
  { name: "Mamaearth", date: "2026-10-22", time: 840, type: "Video" },
];

const getTimes = (from: number, to: number) => {
  const times: number[] = [];
  for (let time = from; time <= to; time += TIME_STEP) times.push(time);
  return times;
};

const isInUse = (time: number, slots: Slot[]) =>
  slots.some((slot) => slot.start <= time && time <= slot.end);

const getNextSlot = (start: number, slots: Slot[]) =>
  slots
    .filter((slot) => slot.start > start)
    .sort((a, b) => a.start - b.start)
    .at(0);

// The latest that hours from "start" can end before the day's next hours.
export const getLatestEnd = (start: number, slots: Slot[]) => {
  const next = getNextSlot(start, slots);
  return next ? next.start - TIME_STEP : MINUTES_IN_DAY;
};

export const getStartOptions = (slots: Slot[]): TimeOption[] =>
  getTimes(0, MINUTES_IN_DAY - TIME_STEP).map((time) => ({
    time,
    isInUse: isInUse(time, slots),
    isDisabled: isInUse(time, slots) || getLatestEnd(time, slots) <= time,
  }));

export const getEndOptions = (start: number, slots: Slot[]): TimeOption[] => {
  const latestEnd = getLatestEnd(start, slots);
  const lastTime = getNextSlot(start, slots)?.end ?? MINUTES_IN_DAY;
  return getTimes(start + TIME_STEP, lastTime).map((time) => ({
    time,
    isInUse: isInUse(time, slots),
    isDisabled: time > latestEnd,
  }));
};

// Suggests hours starting an hour after the day's last ones, or the first free
// time if there is no room. Returns null when the day is full.
export const getNewSlot = (slots: Slot[]): Slot | null => {
  const free = getStartOptions(slots).filter((option) => !option.isDisabled);
  if (free.length === 0) return null;
  const preferred = Math.max(0, ...slots.map((slot) => slot.end)) + 60;
  const start = free.find(({ time }) => time === preferred)?.time ?? free[0].time;
  return { start, end: Math.min(start + 120, getLatestEnd(start, slots)) };
};

// Days that are off match each other, whatever hours they had before.
export const hasSameHours = (a: Day, b: Day) =>
  a.enabled === b.enabled &&
  (!a.enabled || JSON.stringify(a.slots) === JSON.stringify(b.slots));

const getPeriod = (minutes: number) =>
  minutes % MINUTES_IN_DAY < 720 ? "AM" : "PM";

const formatClock = (minutes: number) => {
  const hour = Math.floor(minutes / 60) % 12 || 12;
  return `${hour}:${String(minutes % 60).padStart(2, "0")}`;
};

export const formatTime = (minutes: number) =>
  `${formatClock(minutes)} ${getPeriod(minutes)}`;

// "10:00 AM – 1:00 PM", or "3:00 – 6:00 PM" when both are in the same half.
export const formatSlot = ({ start, end }: Slot) =>
  getPeriod(start) === getPeriod(end) && end < MINUTES_IN_DAY
    ? `${formatClock(start)} – ${formatTime(end)}`
    : `${formatTime(start)} – ${formatTime(end)}`;

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export const formatDateRange = (from: string, to: string) => {
  const [, fromMonth, fromDay] = from.split("-").map(Number);
  const [, toMonth, toDay] = to.split("-").map(Number);
  const month = MONTHS[fromMonth - 1];
  return {
    month:
      from.slice(0, 7) === to.slice(0, 7)
        ? month
        : `${month}–${MONTHS[toMonth - 1]}`,
    days: from === to ? `${fromDay}` : `${fromDay}–${toDay}`,
  };
};

// "Oct 15–18", or "Oct 30 – Nov 2" across months.
export const formatShortRange = (from: string, to: string): string => {
  if (from.slice(0, 7) !== to.slice(0, 7)) {
    return `${formatShortRange(from, from)} – ${formatShortRange(to, to)}`;
  }
  const { month, days } = formatDateRange(from, to);
  return `${month} ${days}`;
};

// Dates are read and shown in UTC, so the day never shifts with the timezone.
const toDate = (date: string) => new Date(`${date}T00:00:00Z`);

const DAY_FORMAT = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const MONTH_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

// "Tue, Oct 20"
export const formatDay = (date: string) => DAY_FORMAT.format(toDate(date));

// Months are "YYYY-MM".
export const formatMonth = (month: string) =>
  MONTH_FORMAT.format(toDate(`${month}-01`));

export const countDays = (from: string, to: string) =>
  (toDate(to).getTime() - toDate(from).getTime()) / 86_400_000 + 1;

export const addMonths = (month: string, count: number) => {
  const date = toDate(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + count);
  return date.toISOString().slice(0, 7);
};

// The month's dates, and how many cells are blank before the 1st (Monday first).
export const getMonthDays = (month: string) => {
  const first = toDate(`${month}-01`);
  const total = countDays(`${month}-01`, `${addMonths(month, 1)}-01`) - 1;
  return {
    blanks: (first.getUTCDay() + 6) % 7,
    dates: Array.from(
      { length: total },
      (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`,
    ),
  };
};
