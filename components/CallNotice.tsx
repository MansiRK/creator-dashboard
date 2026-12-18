"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { VideoIcon } from "@/components/CallIcons";
import Icon from "@/components/Icon";
import { hasBookingHours } from "@/lib/availability";
import {
  formatTime,
  getCallPhase,
  isNoticeTime,
  minutesUntil,
  setCallStartsIn,
  useCallStart,
  useNow,
} from "@/lib/callClock";
import { SAMPLE_UPCOMING } from "@/lib/calls";
import { useCurrentAccount } from "@/lib/store";

const DISMISSED_KEY = "dismissed-call-notices";

const readDismissed = (): string[] => {
  try {
    return JSON.parse(sessionStorage.getItem(DISMISSED_KEY) ?? "[]");
  } catch {
    return [];
  }
};

const BUTTON =
  "flex h-[34px] cursor-pointer items-center justify-center gap-[6px] rounded-[9px] text-[13px] font-semibold";

// Shows on every dashboard page: once 30 minutes before today's call, and again
// when it starts. Each can be dismissed.
const CallNotice = () => {
  const account = useCurrentAccount();
  const start = useCallStart();
  const now = useNow();
  // Only rendered in the browser, inside RequireAccount.
  const [dismissed, setDismissed] = useState(readDismissed);

  // UI only: ?callIn=<minutes> moves the demo call (see lib/callClock.ts).
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("callIn");
    if (value !== null && value.trim() !== "" && Number.isFinite(Number(value))) {
      setCallStartsIn(Number(value));
    }
  }, []);

  if (!account || start === null || !hasBookingHours(account.availability)) return null;
  const call = (account.calls?.upcoming ?? SAMPLE_UPCOMING).find(({ isToday }) => isToday);
  if (!call) return null;

  const isLive = getCallPhase(start, now, call.minutes) === "live";
  if (!isLive && !isNoticeTime(start, now)) return null;
  // A new key for each call time, so moving the demo call shows it again.
  const key = `${start}:${isLive ? "live" : "soon"}`;
  if (dismissed.includes(key)) return null;

  const firstName = call.name.split(" ")[0];
  const dismiss = () => {
    const next = [...dismissed, key];
    setDismissed(next);
    try {
      sessionStorage.setItem(DISMISSED_KEY, JSON.stringify(next));
    } catch {
      // Storage is blocked: it stays dismissed until the page is reloaded.
    }
  };

  return (
    <section
      role={isLive ? "alert" : "status"}
      aria-label="Call notification"
      className="fixed top-[69px] right-[16px] z-30 w-[340px] max-w-[calc(100vw-32px)] rounded-[14px] border border-[#EDEDF1] bg-white p-[16px] font-[family-name:var(--font-geist)] shadow-[0_8px_24px_rgba(24,23,29,0.12)] lg:top-[16px] lg:right-[24px]"
    >
      <div className="flex items-start gap-[12px]">
        <span
          aria-hidden="true"
          className="flex size-[36px] shrink-0 items-center justify-center rounded-full bg-[#F4F5FA] text-[13px] font-semibold text-[#383444]"
        >
          {call.name.charAt(0)}
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={`flex items-center gap-[5px] text-[10.5px] leading-[14px] font-semibold tracking-[0.04em] uppercase ${
              isLive ? "text-[#D94848]" : "text-[#C27A1A]"
            }`}
          >
            <span className="size-[6px] rounded-full bg-current" />
            {isLive ? "Live now" : "Starting soon"}
          </p>
          <p className="mt-[3px] text-[14px] leading-[19px] font-semibold text-[#222127]">
            {isLive
              ? `${firstName} is waiting — your call has started`
              : `Your call with ${firstName} starts in ${minutesUntil(start, now)} min`}
          </p>
          <p className="mt-[4px] text-[11.5px] leading-[16px] text-[#83838B]">
            {call.name} · {call.type} · {isLive ? `${call.minutes} min` : formatTime(start)}
          </p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={dismiss}
          className="flex size-[20px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] hover:bg-[#F4F5FA]"
        >
          <Icon name="✕" size={9} />
        </button>
      </div>
      <div className="mt-[14px] grid grid-cols-2 gap-[8px]">
        <button
          type="button"
          onClick={dismiss}
          className={`${BUTTON} border border-[#E8E8EE] bg-white text-[#222127] hover:bg-[#F4F5FA]`}
        >
          Dismiss
        </button>
        {isLive ? (
          // Does nothing until the call screen is designed.
          <button type="button" className={`${BUTTON} bg-[#D94848] text-white hover:bg-[#C93E3E]`}>
            <VideoIcon />
            Join now
          </button>
        ) : (
          <Link
            href="/dashboard/bookings"
            onClick={dismiss}
            className={`${BUTTON} bg-[#18171D] text-white`}
          >
            View call
          </Link>
        )}
      </div>
    </section>
  );
};

export default CallNotice;
