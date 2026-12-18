export type CallType = "Video" | "Voice";

export type CallRequest = {
  id: string;
  name: string;
  handle: string;
  note: string;
  // Shown as "Fan since Aug 2026".
  fanSince: string;
  // What the fan wrote when booking. Cards show the first sentence.
  message: string;
  type: CallType;
  minutes: number;
  price: number;
  // Shown as written: "Thu, Oct 8 · 4:00 – 4:30 PM".
  day: string;
  time: string;
  respondIn: string;
  // Other requests for the same time: the first one accepted gets the slot.
  otherRequests?: number;
  // For the upcoming list once accepted.
  weekday: string;
  date: number;
};

export type UpcomingCall = {
  id: string;
  name: string;
  type: CallType;
  minutes: number;
  price: number;
  time: string;
  weekday: string;
  date: number;
  isToday?: boolean;
};

// UI only: sample calls from the design, where today is Monday, October 5.
export const SAMPLE_REQUESTS: CallRequest[] = [
  {
    id: "priya",
    name: "Priya Sharma",
    handle: "@priya.wellness",
    note: "First-time booking",
    fanSince: "Aug 2026",
    message: "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
    type: "Video",
    minutes: 30,
    price: 1500,
    day: "Thu, Oct 8",
    time: "4:00 – 4:30 PM",
    respondIn: "22h",
    otherRequests: 1,
    weekday: "Thu",
    date: 8,
  },
  {
    id: "rohan",
    name: "Rohan Mehta",
    handle: "@rohan.lifts",
    note: "Booked 2 calls before",
    fanSince: "Mar 2026",
    message: "Quick fitness Q&A, following up on your last reel.",
    type: "Voice",
    minutes: 15,
    price: 800,
    day: "Fri, Oct 9",
    time: "11:00 – 11:15 AM",
    respondIn: "40h",
    weekday: "Fri",
    date: 9,
  },
];

export const SAMPLE_UPCOMING: UpcomingCall[] = [
  { id: "kabir", name: "Kabir Singh", type: "Video", minutes: 30, price: 1500, time: "4:00 – 4:30 PM", weekday: "Today", date: 5, isToday: true },
  { id: "ananya", name: "Ananya Rao", type: "Voice", minutes: 15, price: 800, time: "6:00 – 6:15 PM", weekday: "Wed", date: 7 },
  { id: "meera", name: "Meera Iyer", type: "Video", minutes: 30, price: 1500, time: "12:00 – 12:30 PM", weekday: "Sat", date: 10 },
];

export const STATS = [
  { label: "Total live streams", value: 1000, change: 12 },
  { label: "Total video calls", value: 1000, change: 12 },
  { label: "Total audio calls", value: 1000, change: 12 },
  { label: "Total bookings", value: 1000, change: 12 },
];

// Joining a call opens this long before it starts.
export const JOIN_WINDOW_MINUTES = 10;

// A notification on every dashboard page this long before a call starts.
export const NOTICE_MINUTES = 30;

export const formatPrice = (price: number) => `₹${price.toLocaleString("en-IN")}`;

// "4:00 – 4:30 PM" → "4:00 PM"
export const getStartTime = (time: string) => {
  const [start] = time.split(" – ");
  return /[AP]M$/.test(start) ? start : `${start} ${time.slice(-2)}`;
};

// The first sentence of a message, for cards.
export const getFirstSentence = (message: string) =>
  message.split(/(?<=[.!?])\s/)[0];
