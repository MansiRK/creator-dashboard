"use client";
import { useMemo, useSyncExternalStore } from "react";
import {
  EMPTY_AVAILABILITY,
  SAMPLE_AVAILABILITY,
  type Availability,
} from "./availability";
import type { CallRequest, UpcomingCall } from "./calls";
import { DEMO_EMAIL, DEMO_PASSWORD } from "./demo";
import type { Profile } from "./profile";

// UI only: accounts and their data live in this browser's localStorage until
// there is an API. Nothing is sent anywhere, and passwords are stored as typed,
// so this is for demos only.

export type Calls = { requests: CallRequest[]; upcoming: UpcomingCall[] };

export type Account = {
  id: string;
  // Lowercase email, or "+" and the digits of a mobile number.
  contact: string;
  // Null for accounts that log in with a mobile number and code.
  password: string | null;
  // Null for the demo account, so screens show the design's sample person.
  profile: Profile | null;
  availability: Availability;
  // Null until the person accepts or declines a call: then the sample calls.
  calls: Calls | null;
};

type Store = { sessionId: string | null; accounts: Account[] };

const STORAGE_KEY = "creators-app";

// Always there, with the design's sample hours, so it opens on the calls.
const DEMO_ACCOUNT: Account = {
  id: "demo",
  contact: DEMO_EMAIL,
  password: DEMO_PASSWORD,
  profile: null,
  availability: SAMPLE_AVAILABILITY,
  calls: null,
};

const EMPTY_STORE: Store = { sessionId: null, accounts: [] };

const listeners = new Set<() => void>();

// The last value read or written. Also keeps the data for this page if
// storage is blocked or full.
let cache: string | null = null;

const readRaw = () => {
  if (cache === null) {
    try {
      cache = localStorage.getItem(STORAGE_KEY) ?? "";
    } catch {
      cache = "";
    }
  }
  return cache;
};

const parse = (raw: string): Store => {
  try {
    const store = raw ? (JSON.parse(raw) as Store) : EMPTY_STORE;
    // The demo account is only stored once it has been changed.
    return store.accounts.some(({ id }) => id === DEMO_ACCOUNT.id)
      ? store
      : { ...store, accounts: [...store.accounts, DEMO_ACCOUNT] };
  } catch {
    return parse("");
  }
};

const readStore = () => parse(readRaw());

const writeStore = (store: Store) => {
  cache = JSON.stringify(store);
  try {
    localStorage.setItem(STORAGE_KEY, cache);
  } catch {
    // Storage is blocked or full: the data lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  // Another tab logged in or saved something.
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
};

// "Aanya@Example.com " → "aanya@example.com", "+91 98765-43210" → "+919876543210"
export const normalizeContact = (contact: string) =>
  contact.includes("@")
    ? contact.trim().toLowerCase()
    : `+${contact.replace(/\D/g, "")}`;

export const findAccount = (contact: string) => {
  const normalized = normalizeContact(contact);
  return readStore().accounts.find((account) => account.contact === normalized);
};

export const isUsernameTaken = (username: string) =>
  readStore().accounts.some((account) => account.profile?.username === username);

export const logIn = (id: string) => writeStore({ ...readStore(), sessionId: id });

export const createAccount = (details: {
  contact: string;
  password: string | null;
  profile: Profile;
}) => {
  const store = readStore();
  const account: Account = {
    id: crypto.randomUUID(),
    contact: normalizeContact(details.contact),
    password: details.password,
    profile: details.profile,
    availability: EMPTY_AVAILABILITY,
    calls: null,
  };
  writeStore({ sessionId: account.id, accounts: [...store.accounts, account] });
};

export const getCurrentAccount = () => {
  const store = readStore();
  return store.accounts.find(({ id }) => id === store.sessionId) ?? null;
};

export const updateCurrentAccount = (
  changes: Partial<Pick<Account, "availability" | "calls">>,
) => {
  const store = readStore();
  writeStore({
    ...store,
    accounts: store.accounts.map((account) =>
      account.id === store.sessionId ? { ...account, ...changes } : account,
    ),
  });
};

// Undefined until the browser's storage has been read, so pages can wait
// instead of showing the wrong screen first. Null when no one is logged in.
export const useCurrentAccount = (): Account | null | undefined => {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  return useMemo(() => {
    if (raw === null) return undefined;
    const store = parse(raw);
    return store.accounts.find(({ id }) => id === store.sessionId) ?? null;
  }, [raw]);
};
