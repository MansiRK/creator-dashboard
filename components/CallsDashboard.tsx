"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BroadcastIcon,
  ClockIcon,
  MoreIcon,
  PhoneIcon,
  SparkleIcon,
  TrendIcon,
  VideoIcon,
} from "@/components/CallIcons";
import DeclineRequestModal from "@/components/DeclineRequestModal";
import Icon from "@/components/Icon";
import RequestPanel from "@/components/RequestPanel";
import {
  formatStarted,
  formatTime,
  formatTimeLeft,
  formatTimeRange,
  getCallPhase,
  minutesUntil,
  MINUTE,
  useCallStart,
  useNow,
  type CallPhase,
} from "@/lib/callClock";
import { getCurrentAccount, updateCurrentAccount } from "@/lib/store";
import {
  JOIN_WINDOW_MINUTES,
  SAMPLE_REQUESTS,
  SAMPLE_UPCOMING,
  STATS,
  formatPrice,
  getFirstSentence,
  type CallRequest,
  type CallType,
  type UpcomingCall,
} from "@/lib/calls";

const SECTION_TITLE =
  "flex items-center gap-[8px] text-[11px] leading-[16px] font-medium tracking-[0.06em] text-[#5F5F69] uppercase";
const COUNT = "rounded-full bg-[#F4F5FA] px-[7px] text-[11px] leading-[18px] font-semibold text-[#383444]";
const OUTLINE_BUTTON =
  "h-[32px] cursor-pointer rounded-[9px] border border-[#E8E8EE] bg-white px-[13px] text-[12.5px] font-semibold text-[#222127] hover:bg-[#F4F5FA]";
const DARK_BUTTON =
  "h-[32px] cursor-pointer rounded-[9px] bg-[#18171D] px-[13px] text-[12.5px] font-semibold text-white";
const RED_BUTTON =
  "flex cursor-pointer items-center justify-center gap-[6px] rounded-[9px] bg-[#D94848] font-semibold text-white hover:bg-[#C93E3E]";

const TOAST_DURATION = 6000;

// Today's call, timed by the demo clock.
type TimedCall = { call: UpcomingCall; start: number; phase: CallPhase; now: number };

const CallsDashboard = () => {
  const [calls, setCalls] = useState(() => {
    const stored = getCurrentAccount()?.calls;
    if (!stored) return { requests: SAMPLE_REQUESTS, upcoming: SAMPLE_UPCOMING };
    // Saved before requests had messages: fill in what's missing.
    return {
      ...stored,
      requests: stored.requests.map((request) => ({
        ...SAMPLE_REQUESTS.find(({ id }) => id === request.id),
        ...request,
      })),
    };
  });
  const { requests, upcoming } = calls;
  // The request open in the side panel, and the one being declined.
  const [viewing, setViewing] = useState<CallRequest | null>(null);
  const [declining, setDeclining] = useState<CallRequest | null>(null);
  // The last declined request and where it was, so it can be undone.
  const [declined, setDeclined] = useState<{ request: CallRequest; index: number; key: number } | null>(null);

  useEffect(() => {
    if (!declined) return;
    const timer = setTimeout(() => setDeclined(null), TOAST_DURATION);
    return () => clearTimeout(timer);
  }, [declined]);

  const saveCalls = (next: typeof calls) => {
    setCalls(next);
    updateCurrentAccount({ calls: next });
  };
  const removeRequest = (request: CallRequest) =>
    requests.filter(({ id }) => id !== request.id);
  const start = useCallStart();
  const now = useNow();
  const todayCall = upcoming.find((call) => call.isToday);
  const next: TimedCall | null =
    todayCall && start !== null
      ? { call: todayCall, start, now, phase: getCallPhase(start, now, todayCall.minutes) }
      : null;
  // A call that has ended moves out of the upcoming list.
  const shownUpcoming =
    next?.phase === "ended" ? upcoming.filter((call) => call !== todayCall) : upcoming;

  const handleDecline = (request: CallRequest) => {
    saveCalls({ requests: removeRequest(request), upcoming });
    setDeclining(null);
    setDeclined({ request, index: requests.findIndex(({ id }) => id === request.id), key: Date.now() });
  };

  const handleUndo = () => {
    if (!declined) return;
    const restored = [...requests];
    restored.splice(declined.index, 0, declined.request);
    saveCalls({ requests: restored, upcoming });
    setDeclined(null);
  };

  const handleAccept = (request: CallRequest) => {
    setViewing(null);
    saveCalls({
      requests: removeRequest(request),
      upcoming: [
        ...upcoming,
        {
          id: request.id,
          name: request.name,
          type: request.type,
          minutes: request.minutes,
          price: request.price,
          time: request.time,
          weekday: request.weekday,
          date: request.date,
        },
      ].sort((a, b) => a.date - b.date),
    });
  };

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-[16px] lg:-mt-[12px]">
        <div>
          <h1 className="text-[24px] leading-[32px] font-semibold text-[#222127]">Bookings</h1>
          <p className="mt-[2px] text-[13px] leading-[18px] text-[#6C6C75]">
            Manage 1:1 call requests from fans and brands, and your upcoming calls.
          </p>
        </div>
        <Link
          href="/dashboard/bookings/availability"
          className="flex h-[40px] items-center gap-[8px] rounded-[12px] border border-[#E8E8EE] px-[14px] text-[13px] font-semibold text-[#222127] hover:bg-[#F4F5FA]"
        >
          <Icon name="Calendar-gray" size={14} />
          Manage availability &amp; Pricing
        </Link>
      </div>

      <ul className="mt-[24px] grid gap-[10px] sm:gap-[16px] border-b border-[#EDEDF1] pb-[18px] grid-cols-2 xl:grid-cols-4 xl:gap-[24px]">
        {STATS.map(({ label, value, change }) => (
          <li key={label} className="rounded-[12px] border border-[#EDEDF1] p-[6px] pb-[14px] sm:pb-[22px]">
            <div className="rounded-[8px] bg-[#F5F5F5] px-[10px] py-[10px]">
              <p className="flex items-center gap-[6px] text-[12px] leading-[16px] text-[#6C6C75]">
                <span className="flex size-[16px] items-center justify-center rounded-[4px] bg-[#E5DEEB] text-[#7C3AED]">
                  <BroadcastIcon size={11} />
                </span>
                {label}
              </p>
              <p className="mt-[6px] pl-[22px] text-[17px] leading-[22px] font-semibold text-[#222127]">
                {value.toLocaleString("en-IN")}
              </p>
            </div>
            <p className="mt-[14px] flex flex-wrap items-center gap-x-[5px] px-[6px] sm:mt-[24px] text-[12px] leading-[16px] text-[#83838B]">
              <TrendIcon className="text-[#2E9E4F]" />
              <span className="font-semibold text-[#2E9E4F]">+{change}</span>
              from last week
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-[16px] grid items-start gap-[24px] xl:grid-cols-[minmax(0,1fr)_338px]">
        <aside className="grid gap-[12px] xl:order-last xl:mt-[30px]" aria-label="Next call and AI agent">
          {next && next.phase !== "ended" && <NextCallCard {...next} />}

          <section className="flex items-center gap-[12px] rounded-[12px] border border-[#EDEDF1] px-[14px] py-[12px]">
            <SparkleIcon className="text-[#5F5F69]" />
            <p className="flex-1 text-[13px] leading-[18px] text-[#383444]">
              Your AI agent spoke with 2 brands — Zomato and Lenskart
            </p>
            <button type="button" className="flex shrink-0 cursor-pointer items-center gap-[4px] text-[13px] font-semibold text-[#222127]">
              View all
              <Icon name="CaretDown" size={9} className="-rotate-90" />
            </button>
          </section>
        </aside>

        <div className="min-w-0">
          <div className="flex justify-end">
            <button type="button" className="flex cursor-pointer items-center gap-[5px] text-[13px] leading-[18px] font-medium text-[#383444] hover:text-[#18171D]">
              Past calls
              <Icon name="CaretDown" size={9} className="-rotate-90" />
            </button>
          </div>

          <section aria-labelledby="requests-title" className="mt-[12px]">
            <div className="flex flex-wrap items-center justify-between gap-x-[16px] gap-y-[4px]">
              <h2 id="requests-title" className={SECTION_TITLE}>
                Needs your response <span className={COUNT}>{requests.length}</span>
              </h2>
              <p className="text-[11px] leading-[16px] text-[#83838B]">
                Unanswered requests expire after 48h, or 2h before the call
              </p>
            </div>
            {requests.length === 0 ? (
              <p className="mt-[10px] rounded-[14px] border border-dashed border-[#E3E2E6] px-[20px] py-[18px] text-center text-[13px] text-[#6C6C75]">
                You’re all caught up. New requests show up here.
              </p>
            ) : (
              <ul className="mt-[10px] grid gap-[12px]">
                {requests.map((request) => (
                  <RequestCard
                    key={request.id}
                    request={request}
                    isSelected={viewing?.id === request.id}
                    onView={() => setViewing(request)}
                    onAccept={() => handleAccept(request)}
                    onDecline={() => setDeclining(request)}
                  />
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="upcoming-title" className="mt-[24px]">
            <h2 id="upcoming-title" className={SECTION_TITLE}>
              Upcoming <span className={COUNT}>{shownUpcoming.length}</span>
            </h2>
            <ul className="mt-[10px] divide-y divide-[#EDEDF1] rounded-[14px] border border-[#EDEDF1]">
              {shownUpcoming.map((call) => (
                <UpcomingRow
                  key={call.id}
                  call={call}
                  timing={call === todayCall ? next : null}
                />
              ))}
            </ul>
          </section>
        </div>
      </div>

      {viewing && (
        <RequestPanel
          request={viewing}
          onClose={() => setViewing(null)}
          onAccept={() => handleAccept(viewing)}
          onDecline={() => {
            setViewing(null);
            setDeclining(viewing);
          }}
        />
      )}

      {declining && (
        <DeclineRequestModal
          request={declining}
          onCancel={() => setDeclining(null)}
          onDecline={() => handleDecline(declining)}
        />
      )}

      {declined && (
        <p
          key={declined.key}
          className="fixed bottom-[24px] left-1/2 z-50 flex w-max max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-[10px] rounded-[10px] bg-[#1A9E58] px-[16px] py-[11px] text-[13px] leading-[18px] font-medium text-white shadow-[0_8px_24px_rgba(24,23,29,0.18)]"
        >
          <Icon name="Check-white" size={14} />
          <span>
            Request declined · {declined.request.name.split(" ")[0]} is refunded {formatPrice(declined.request.price)}
          </span>
          <button
            type="button"
            onClick={handleUndo}
            className="ml-[6px] cursor-pointer font-semibold underline underline-offset-2"
          >
            Undo
          </button>
        </p>
      )}
      <p role="status" className="sr-only">
        {declined
          ? `Request declined. ${declined.request.name.split(" ")[0]} is refunded ${formatPrice(declined.request.price)}.`
          : ""}
      </p>
    </>
  );
};

const NextCallCard = ({ call, start, now, phase }: TimedCall) => {
  const minutesLeft = minutesUntil(start, now);
  const firstName = call.name.split(" ")[0];
  return (
    <section className="rounded-[14px] bg-[#18171D] px-[18px] pt-[16px] pb-[20px] text-white" aria-label="Next call">
      <div className="flex items-center justify-between gap-[12px] text-[11px] leading-[16px]">
        <span className="rounded-full bg-[#2C2B31] px-[9px] py-[2px] font-medium text-[#C1C1C5]">
          {phase === "live" ? "Live now" : "Next call"}
        </span>
        <span className="font-medium text-[#C1C1C5]">
          {phase === "live"
            ? formatStarted(start, now)
            : minutesLeft === 0
              ? "Starting now"
              : `in ${formatTimeLeft(minutesLeft)}`}
        </span>
      </div>
      <div className="mt-[10px] flex items-center gap-[12px]">
        <span className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-[#2C2B31] text-[13px] font-semibold">
          {call.name.charAt(0)}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[16px] leading-[22px] font-semibold">{call.name}</span>
          <span className="block text-[12px] leading-[17px] text-[#A8A8B0]">
            Today · {formatTime(start)} · {call.type} · {call.minutes} min
          </span>
        </span>
      </div>
      {/* Join buttons do nothing until the call screen is designed. */}
      {phase === "later" ? (
        <button
          type="button"
          disabled
          className="mt-[16px] h-[34px] w-full rounded-[9px] bg-[#2E2D34] text-[13px] font-semibold text-[#C1C1C5]"
        >
          Opens at {formatTime(start - JOIN_WINDOW_MINUTES * MINUTE)}
        </button>
      ) : phase === "live" ? (
        <button type="button" className={`${RED_BUTTON} mt-[16px] h-[34px] w-full text-[13px]`}>
          Join now
        </button>
      ) : (
        <button
          type="button"
          className="mt-[16px] h-[34px] w-full cursor-pointer rounded-[9px] bg-white text-[13px] font-semibold text-[#18171D] hover:bg-[#F0F0F0]"
        >
          Join call
        </button>
      )}
      <p className="mt-[10px] text-[11px] leading-[15px] text-[#83838B]">
        {phase === "later"
          ? `You can join ${JOIN_WINDOW_MINUTES} minutes before the call.`
          : phase === "live"
            ? `${firstName} is waiting for you.`
            : `Check your camera and mic in the lobby before ${firstName} joins.`}
      </p>
    </section>
  );
};

const TypeLabel = ({ type, minutes }: { type: CallType; minutes: number }) => (
  <span className="flex items-center gap-[4px]">
    {type === "Video" ? <VideoIcon /> : <PhoneIcon />}
    {type} · {minutes} min
  </span>
);

const Avatar = ({ name, size }: { name: string; size: number }) => (
  <span
    aria-hidden="true"
    className="flex shrink-0 items-center justify-center rounded-full bg-[#F4F5FA] text-[11px] font-semibold text-[#383444]"
    style={{ width: size, height: size }}
  >
    {name.charAt(0)}
  </span>
);

type RequestCardProps = {
  request: CallRequest;
  // Open in the side panel.
  isSelected: boolean;
  onView: () => void;
  onAccept: () => void;
  onDecline: () => void;
};

const RequestCard = ({ request, isSelected, onView, onAccept, onDecline }: RequestCardProps) => (
  <li
    className={`rounded-[14px] border px-[16px] pt-[22px] pb-[20px] sm:px-[20px] ${
      isSelected ? "border-[#18171D]" : "border-[#EDEDF1]"
    }`}
  >
    <div className="flex items-start gap-[10px]">
      <Avatar name={request.name} size={24} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-[10px] gap-y-[2px]">
          <span className="text-[15px] leading-[20px] font-semibold text-[#222127]">{request.name}</span>
          <span className="text-[11px] leading-[16px] text-[#6C6C75]">
            <TypeLabel type={request.type} minutes={request.minutes} />
          </span>
        </p>
        <p className="text-[12px] leading-[18px] text-[#83838B]">
          {request.handle} · {request.note}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-[6px]">
        <span className="text-[16px] leading-[20px] font-semibold text-[#222127]">{formatPrice(request.price)}</span>
        <span className="flex items-center gap-[5px] rounded-full bg-[#FFF4E5] px-[9px] text-[11px] leading-[20px] font-medium text-[#C27A1A]">
          <ClockIcon />
          Respond in {request.respondIn}
        </span>
      </div>
    </div>
    <p className="mt-[14px] flex items-center gap-[8px] text-[13px] leading-[18px] text-[#383444]">
      <Icon name="Calendar-gray" size={13} />
      {request.day} · {request.time}
    </p>
    {request.otherRequests ? (
      <p className="mt-[10px] flex w-fit items-center gap-[6px] rounded-[6px] bg-[#F4F5FA] px-[8px] py-[3px] text-[11px] leading-[16px] text-[#383444]">
        <ClockIcon className="text-[#6C6C75]" />
        {request.otherRequests} other {request.otherRequests === 1 ? "request" : "requests"} for this time · the first one you accept gets the slot
      </p>
    ) : null}
    {request.message && (
      <p className="mt-[10px] text-[12.5px] leading-[18px] text-[#5F5F69]">
        “{getFirstSentence(request.message)}”
      </p>
    )}
    <div className="mt-[16px] flex flex-wrap items-center justify-between gap-[10px]">
      <button type="button" onClick={onView} className="flex cursor-pointer items-center gap-[5px] text-[12.5px] font-medium text-[#383444] hover:text-[#18171D]">
        View details
        <Icon name="CaretDown" size={9} className="-rotate-90" />
      </button>
      <div className="flex gap-[8px]">
        <button type="button" onClick={onDecline} className={OUTLINE_BUTTON}>
          Decline
        </button>
        <button type="button" onClick={onAccept} className={DARK_BUTTON}>
          Accept
        </button>
      </div>
    </div>
  </li>
);

type UpcomingRowProps = {
  call: UpcomingCall;
  // Only for today's call.
  timing: TimedCall | null;
};

const UpcomingRow = ({ call, timing }: UpcomingRowProps) => {
  const phase = timing?.phase;
  const minutesLeft = timing ? minutesUntil(timing.start, timing.now) : 0;
  return (
    <li className="flex flex-wrap items-center gap-x-[14px] gap-y-[10px] px-[14px] py-[14px] sm:px-[16px]">
      <span
        className={`flex size-[54px] shrink-0 flex-col items-center justify-center rounded-[8px] ${
          call.isToday ? "bg-[#18171D] text-white" : "bg-[#F4F5FA] text-[#222127]"
        }`}
      >
        <span className={`text-[9px] leading-[12px] font-medium uppercase ${call.isToday ? "text-[#C1C1C5]" : "text-[#83838B]"}`}>
          {call.weekday}
        </span>
        <span className="text-[18px] leading-[22px] font-semibold">{call.date}</span>
      </span>
      <Avatar name={call.name} size={22} />
      <div className="min-w-0 flex-1 basis-[180px]">
        <p className="truncate text-[13.5px] leading-[19px] font-semibold text-[#222127]">{call.name}</p>
        <p className="mt-[2px] flex items-center gap-[6px] text-[12px] leading-[17px] text-[#6C6C75]">
          {call.type === "Video" ? <VideoIcon /> : <PhoneIcon />}
          {timing ? formatTimeRange(timing.start, call.minutes) : call.time} · {call.type} · {call.minutes} min · {formatPrice(call.price)}
        </p>
      </div>
      <div className="ml-auto flex items-center gap-[10px]">
        {phase === "later" ? (
          <span className="flex items-center gap-[5px] text-[12px] leading-[17px] text-[#6C6C75]">
            <ClockIcon />
            Starts in {formatTimeLeft(minutesLeft)}
          </span>
        ) : phase === "joinable" ? (
          <>
            <span className="flex items-center gap-[5px] rounded-full bg-[#E6F4EC] px-[10px] text-[11px] leading-[22px] font-medium text-[#2E9260]">
              <ClockIcon />
              {minutesLeft === 0 ? "Starting now" : `Starts in ${minutesLeft} min`}
            </span>
            <button type="button" className={`${DARK_BUTTON} flex items-center gap-[6px]`}>
              <VideoIcon />
              Join
            </button>
          </>
        ) : phase === "live" ? (
          <>
            <span className="flex items-center gap-[5px] rounded-full bg-[#FFEBEB] px-[10px] text-[11px] leading-[22px] font-medium text-[#D94848]">
              <span className="size-[5px] rounded-full bg-current" />
              Live
            </span>
            <button type="button" className={`${RED_BUTTON} h-[32px] px-[14px] text-[12.5px]`}>
              <VideoIcon />
              Join now
            </button>
          </>
        ) : (
          <button type="button" className={OUTLINE_BUTTON}>
            Details
          </button>
        )}
        <button
          type="button"
          aria-label={`More options for ${call.name}`}
          className="flex size-[28px] cursor-pointer items-center justify-center rounded-[8px] text-[#83838B] hover:bg-[#F4F5FA]"
        >
          <MoreIcon />
        </button>
      </div>
    </li>
  );
};

export default CallsDashboard;
