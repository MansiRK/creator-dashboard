"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { JOIN_WINDOW_MINUTES, NOTICE_MINUTES } from "./calls";

// UI only: there are no real calls, so today's call starts a set time after the
// dashboard is first opened in this tab, and every state can be seen in order.
// Add ?callIn=<minutes> to any dashboard address to move it, for example
// ?callIn=135 (2h 15m away), ?callIn=25, ?callIn=5 or ?callIn=-2 (started).
const DEMO_MINUTES_TO_CALL = 31;
const STORAGE_KEY = "demo-next-call-start";
export const MINUTE = 60_000;

const listeners = new Set<() => void>();
// Used if storage is blocked.
let fallbackStart = 0;

// When today's call starts, in milliseconds. Set on first read.
const readStart = () => {
  try {
    const stored = Number(sessionStorage.getItem(STORAGE_KEY));
    if (stored) return stored;
    const start = Date.now() + DEMO_MINUTES_TO_CALL * MINUTE;
    sessionStorage.setItem(STORAGE_KEY, String(start));
    return start;
  } catch {
    fallbackStart ||= Date.now() + DEMO_MINUTES_TO_CALL * MINUTE;
    return fallbackStart;
  }
};

export const setCallStartsIn = (minutes: number) => {
  const start = Date.now() + minutes * MINUTE;
  fallbackStart = start;
  try {
    sessionStorage.setItem(STORAGE_KEY, String(start));
  } catch {
    // Storage is blocked: the time lasts until the page is reloaded.
  }
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Null until the browser has been read.
export const useCallStart = () =>
  useSyncExternalStore(subscribe, readStart, () => null);

// The current time, updated every few seconds and when the call is moved.
export const useNow = () => {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, 5000);
    const unsubscribe = subscribe(tick);
    return () => {
      clearInterval(timer);
      unsubscribe();
    };
  }, []);
  return now;
};

export type CallPhase =
  // More than 10 minutes away: shows when joining opens.
  | "later"
  // 10 minutes or less: joining is open.
  | "joinable"
  // Started and not over: the other person is waiting.
  | "live"
  | "ended";

export const getCallPhase = (start: number, now: number, minutes: number): CallPhase => {
  if (now >= start + minutes * MINUTE) return "ended";
  if (now >= start) return "live";
  return start - now <= JOIN_WINDOW_MINUTES * MINUTE ? "joinable" : "later";
};

export const isNoticeTime = (start: number, now: number) =>
  now < start && start - now <= NOTICE_MINUTES * MINUTE;

// Whole minutes until the start, rounded up so "in 1 min" shows until it starts.
export const minutesUntil = (start: number, now: number) =>
  Math.max(0, Math.ceil((start - now) / MINUTE));

// "in 2h 15m", "in 8 min"
export const formatTimeLeft = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes} min`;
};

// "Started 2 min ago", "Started just now"
export const formatStarted = (start: number, now: number) => {
  const minutes = Math.floor((now - start) / MINUTE);
  return minutes < 1 ? "Started just now" : `Started ${minutes} min ago`;
};

const TIME = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });

// "4:00 PM"
export const formatTime = (time: number) => TIME.format(time);

// "4:00 – 4:30 PM", or "11:45 AM – 12:15 PM" across noon.
export const formatTimeRange = (start: number, minutes: number) => {
  const from = formatTime(start);
  const to = formatTime(start + minutes * MINUTE);
  return from.slice(-2) === to.slice(-2)
    ? `${from.slice(0, -3)} – ${to}`
    : `${from} – ${to}`;
};
