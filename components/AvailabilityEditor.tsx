"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import UnavailableDays from "@/components/UnavailableDays";
import UnsavedChangesModal from "@/components/UnsavedChangesModal";
import WeeklyHours from "@/components/WeeklyHours";
import {
  RECOMMENDED_RULES,
  EMPTY_AVAILABILITY,
  RULE_FIELDS,
  TIMEZONES,
  type Availability,
} from "@/lib/availability";
import { getCurrentAccount, updateCurrentAccount } from "@/lib/store";
import { useLeaveGuard } from "@/lib/useLeaveGuard";

type Tab = "availability" | "pricing";

// What the person is trying to do while there are unsaved changes.
type Pending = { type: "leave"; href: string } | { type: "tab"; tab: Tab };

// UI only: how long the pretend save takes, so the saving state shows.
const SAVE_DELAY = 800;
const TOAST_DURATION = 4000;

const CHANGE_NAMES: [keyof Availability, string][] = [
  ["days", "weekly hours"],
  ["timeOff", "unavailable days"],
  ["rules", "booking rules"],
  ["timezone", "timezone"],
];

// "weekly hours", "weekly hours and booking rules", "a, b and c"
const describeChanges = (draft: Availability, saved: Availability) => {
  const names = CHANGE_NAMES.filter(
    ([key]) => JSON.stringify(draft[key]) !== JSON.stringify(saved[key]),
  ).map(([, name]) => name);
  const last = names.pop();
  return names.length > 0 ? `${names.join(", ")} and ${last}` : last;
};

const TABS: { id: Tab; label: string; icon: string; activeIcon: string }[] = [
  { id: "availability", label: "Availability", icon: "Calendar-gray", activeIcon: "Calendar" },
  { id: "pricing", label: "Pricing", icon: "CreditCard", activeIcon: "CreditCard" },
];

const CARD = "rounded-[18px] border border-[#EDEDF1] px-[20px] pt-[20px]";
const CARD_TITLE = "text-[15px] leading-[20px] font-semibold text-[#222127]";
const CARD_TEXT = "text-[12px] leading-[16px] text-[#6C6C75]";
// field-sizing makes a select as wide as its value, not its longest option.
const SELECT =
  "cursor-pointer appearance-none field-sizing-content text-[13px] font-medium text-[#222127]";

const AvailabilityEditor = () => {
  // Only shown to a logged-in account, after its storage has been read.
  const [saved, setSaved] = useState(
    () => getCurrentAccount()?.availability ?? EMPTY_AVAILABILITY,
  );
  const [draft, setDraft] = useState(saved);
  const [tab, setTab] = useState<Tab>("availability");
  const [isSaving, setIsSaving] = useState(false);
  // Changes each save, so a second save restarts the toast's timer.
  const [toastKey, setToastKey] = useState(0);
  const [pending, setPending] = useState<Pending | null>(null);
  const router = useRouter();
  const hasChanges = JSON.stringify(draft) !== JSON.stringify(saved);

  const handleLeave = useCallback((href: string) => setPending({ type: "leave", href }), []);
  useLeaveGuard(hasChanges && !isSaving, handleLeave);

  useEffect(() => {
    if (toastKey === 0) return;
    const timer = setTimeout(() => setToastKey(0), TOAST_DURATION);
    return () => clearTimeout(timer);
  }, [toastKey]);

  const update = (changes: Partial<Availability>) =>
    setDraft({ ...draft, ...changes });

  // UI only: saves to this browser after a short pretend wait.
  const save = async () => {
    setIsSaving(true);
    await new Promise((resolve) => setTimeout(resolve, SAVE_DELAY));
    setSaved(draft);
    updateCurrentAccount({ availability: draft });
    setIsSaving(false);
    setToastKey(Date.now());
  };

  const handleTabChange = (next: Tab) => {
    if (next === tab) return;
    if (hasChanges) setPending({ type: "tab", tab: next });
    else setTab(next);
  };

  // Finishes what the person was doing before the unsaved-changes question.
  const continuePending = () => {
    if (!pending) return;
    if (pending.type === "leave") router.push(pending.href);
    else setTab(pending.tab);
    setPending(null);
  };

  const handleDiscard = () => {
    setDraft(saved);
    continuePending();
  };

  const handleSaveAndContinue = async () => {
    await save();
    continuePending();
  };

  const changes = describeChanges(draft, saved);

  return (
    <div className="pb-[64px]">
      <Link
        href="/dashboard/bookings"
        className="flex w-fit items-center gap-[7px] text-[13px] leading-[20px] font-medium text-[#5F5F69] hover:text-[#222127] lg:-mt-[16px]"
      >
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 6H1M5 2L1 6l4 4" />
        </svg>
        Bookings
      </Link>

      <div className="mt-[23px] flex flex-wrap items-center justify-between gap-x-[24px] gap-y-[16px]">
        <div>
          <h1 className="text-[24px] leading-[32px] font-semibold text-[#222127]">
            Availability &amp; pricing
          </h1>
          <p className="mt-[4px] text-[14px] leading-[20px] text-[#6C6C75]">
            Set when people can book you, and what your calls cost.
          </p>
        </div>
        <div className={`flex-wrap items-center gap-[12px] ${tab === "availability" ? "flex" : "hidden"}`}>
          <div className="relative">
            <Icon name="Globe" size={16} className="pointer-events-none absolute top-1/2 left-[14px] -translate-y-1/2" />
            <select
              aria-label="Timezone"
              value={draft.timezone}
              onChange={(event) => update({ timezone: event.target.value })}
              className={`${SELECT} h-[39px] rounded-[12px] border border-[#E8E8EE] bg-white pr-[34px] pl-[37px]`}
            >
              {TIMEZONES.map((timezone) => (
                <option key={timezone}>{timezone}</option>
              ))}
            </select>
            <Caret className="right-[15px]" />
          </div>
          <button
            type="button"
            onClick={save}
            disabled={!hasChanges || isSaving}
            className={`h-[39px] min-w-[146px] rounded-[10px] px-[17px] text-[14px] font-semibold ${
              isSaving
                ? "cursor-wait bg-[#353241] text-[#C1C1C5]"
                : "cursor-pointer bg-[#18171D] text-white disabled:cursor-not-allowed disabled:bg-[#EBEAE6] disabled:text-[#A8A8B0]"
            }`}
          >
            {isSaving ? "Saving…" : "Save availability"}
          </button>
        </div>
      </div>

      <div role="tablist" aria-label="Bookings settings" className="mt-[20px] flex w-fit gap-[4px] rounded-[12px] border border-[#EDEDF1] p-[3px]">
        {TABS.map(({ id, label, icon, activeIcon }) => {
          const isActive = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={isActive}
              aria-controls={`panel-${id}`}
              onClick={() => handleTabChange(id)}
              className={`flex h-[34px] cursor-pointer items-center gap-[8px] rounded-[9px] px-[14px] text-[13.5px] font-semibold ${
                isActive ? "bg-[#18171D] text-white" : "text-[#6F6E74] hover:text-[#222127]"
              }`}
            >
              <Icon name={isActive ? activeIcon : icon} size={14} className={isActive && id === "pricing" ? "invert" : ""} />
              {label}
            </button>
          );
        })}
      </div>

      {tab === "pricing" ? (
        <section
          id="panel-pricing"
          role="tabpanel"
          aria-labelledby="tab-pricing"
          className="mt-[20px] rounded-[18px] border border-[#EDEDF1] px-[24px] py-[40px] text-center"
        >
          <h2 className="text-[16px] leading-[21px] font-semibold text-[#222127]">Call prices</h2>
          <p className="mx-auto mt-[6px] max-w-[360px] text-[13px] leading-[18px] text-[#6C6C75]">
            Set what fans and brands pay for each video or voice call. Coming soon.
          </p>
        </section>
      ) : (
        <div id="panel-availability" role="tabpanel" aria-labelledby="tab-availability" className="mt-[20px] grid items-start gap-[24px] xl:grid-cols-[minmax(0,1fr)_361px]">
          <WeeklyHours days={draft.days} onChange={(days) => update({ days })} />

          <div className="grid items-start gap-[16px] md:max-xl:grid-cols-2">
            <UnavailableDays
              timeOff={draft.timeOff}
              onChange={(timeOff) => update({ timeOff })}
            />

            <section className={`${CARD} pb-[20px]`}>
              <h2 className={CARD_TITLE}>Booking rules</h2>
              <p className={`${CARD_TEXT} mt-[13px]`}>
                Recommended settings — most creators keep these.
              </p>
              <div className="mt-[13px] space-y-[14px]">
                {RULE_FIELDS.map(({ key, label, options }) => (
                  <div key={key} className="flex items-center justify-between gap-[12px]">
                    <label
                      htmlFor={`rule-${key}`}
                      className="text-[13px] leading-[18px] font-medium text-[#383444]"
                    >
                      {label}
                    </label>
                    <div className="relative">
                      <select
                        id={`rule-${key}`}
                        value={draft.rules[key]}
                        onChange={(event) =>
                          update({ rules: { ...draft.rules, [key]: event.target.value } })
                        }
                        className={`${SELECT} block h-[31px] rounded-[9px] bg-[#F3F2F0] pr-[27px] pl-[10px]`}
                      >
                        {options.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                      <Caret className="right-[10px]" />
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => update({ rules: RECOMMENDED_RULES })}
                className="mt-[13px] block cursor-pointer text-[12.5px] leading-[18px] font-semibold text-[#383444] hover:text-[#18171D]"
              >
                Reset to recommended
              </button>
            </section>

            <section className={`${CARD} pb-[20px]`}>
              <h2 className={CARD_TITLE}>Barter collaborations</h2>
              <p className={`${CARD_TEXT} mt-[11px]`}>
                Whether brands can offer you a product-exchange deal instead of a paid
                one — based on your Instagram follower count.
              </p>
              <p className="mt-[9px] flex gap-[8px] text-[13px] leading-[18px] font-semibold text-[#222127]">
                <span className="mt-[5px] size-[8px] shrink-0 rounded-full bg-[#18171D]" />
                Available to you — under 10,000 Instagram followers
              </p>
              <p className={`${CARD_TEXT} mt-[9px]`}>
                AI never takes a barter call, even if your AI agent is on. You’ll handle
                those yourself.
              </p>
            </section>
          </div>
        </div>
      )}

      {toastKey > 0 && (
        <p
          key={toastKey}
          className="fixed bottom-[84px] left-1/2 z-50 flex w-max max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-[10px] rounded-[10px] bg-[#2E9260] px-[16px] py-[11px] text-[13px] leading-[18px] font-medium text-white shadow-[0_8px_24px_rgba(24,23,29,0.18)] xl:bottom-[19px]"
        >
          <Icon name="Check-white" size={14} />
          Availability saved · Your booked calls stay as they are
        </p>
      )}
      <p role="status" className="sr-only">
        {toastKey > 0 ? "Availability saved. Your booked calls stay as they are." : ""}
      </p>

      {pending && (
        <UnsavedChangesModal
          message={
            pending.type === "leave"
              ? `You changed your ${changes}. If you leave now, these changes won’t be saved.`
              : `You changed your ${changes}. Save them before you switch to Pricing, or they’ll be lost.`
          }
          saveLabel={pending.type === "leave" ? "Save and leave" : "Save availability"}
          stayLabel={pending.type === "leave" ? "Keep editing" : "Stay on Availability"}
          isSaving={isSaving}
          onDiscard={handleDiscard}
          onSave={handleSaveAndContinue}
          onStay={() => setPending(null)}
        />
      )}
    </div>
  );
};

const Caret = ({ className }: { className: string }) => (
  <Icon
    name="CaretDown"
    size={10}
    className={`pointer-events-none absolute top-1/2 -translate-y-1/2 ${className}`}
  />
);

export default AvailabilityEditor;
