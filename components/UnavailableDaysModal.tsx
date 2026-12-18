"use client";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import Icon from "@/components/Icon";
import {
  addMonths,
  BOOKED_CALLS,
  countDays,
  DEMO_TODAY,
  formatDay,
  formatMonth,
  formatShortRange,
  formatTime,
  getMonthDays,
  type TimeOff,
} from "@/lib/availability";

type UnavailableDaysModalProps = {
  timeOff: TimeOff[];
  onAdd: (item: TimeOff) => void;
  onClose: () => void;
};

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const THIS_MONTH = DEMO_TODAY.slice(0, 7);

const UnavailableDaysModal = ({ timeOff, onAdd, onClose }: UnavailableDaysModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isBackdropPressRef = useRef(false);
  const [month, setMonth] = useState(THIS_MONTH);
  const [range, setRange] = useState<{ from: string; to: string } | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open) dialog?.showModal();
  }, []);

  // ISO dates sort alphabetically, so they can be compared as text.
  const isTaken = (date: string) =>
    timeOff.some((item) => item.from <= date && date <= item.to);

  const handlePick = (date: string) => {
    const canExtend =
      range !== null &&
      range.from === range.to &&
      date > range.from &&
      !timeOff.some((item) => item.from > range.from && item.from < date);
    setRange(canExtend ? { from: range.from, to: date } : { from: date, to: date });
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!range) return;
    onAdd({ id: crypto.randomUUID(), ...range, reason: note.trim() || "Time off" });
    onClose();
  };

  const { blanks, dates } = getMonthDays(month);
  const takenThisMonth = timeOff.filter(
    (item) => item.from.slice(0, 7) <= month && month <= item.to.slice(0, 7),
  );
  const calls = range
    ? BOOKED_CALLS.filter((call) => range.from <= call.date && call.date <= range.to)
    : [];
  const dayCount = range ? countDays(range.from, range.to) : 0;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="unavailable-title"
      onClose={onClose}
      // Close on a click that starts and ends on the backdrop, so selecting
      // text inside and releasing outside does not close it.
      onPointerDown={(event) => {
        isBackdropPressRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (isBackdropPressRef.current && event.target === event.currentTarget) {
          onClose();
        }
        isBackdropPressRef.current = false;
      }}
      className="m-auto max-h-[calc(100dvh-32px)] w-[560px] max-w-[calc(100vw-32px)] overflow-y-auto rounded-[20px] bg-white backdrop:bg-[#18171D]/45"
    >
      <form onSubmit={handleSubmit} className="px-[16px] pt-[28px] pb-[30px] sm:px-[28px]">
        <div className="flex items-start justify-between">
          <h2 id="unavailable-title" className="text-[20px] leading-[28px] font-semibold text-[#222127]">
            Add unavailable days
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="-mt-[3px] -mr-[8px] flex size-[28px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] hover:bg-[#F3F2F0]"
          >
            <Icon name="✕" size={12} />
          </button>
        </div>
        <p className="mt-[2px] text-[13px] leading-[19px] text-[#6C6C75]">
          Pick the days you’re not available. No one can book you on these days.
        </p>

        <div className="mt-[17px] rounded-[14px] border border-[#EDECE8] px-[8px] pt-[12px] pb-[14px] sm:px-[16px]">
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              disabled={month === THIS_MONTH}
              onClick={() => setMonth(addMonths(month, -1))}
              className="flex size-[28px] cursor-pointer items-center justify-center rounded-[8px] hover:bg-[#F3F2F0] disabled:cursor-not-allowed disabled:bg-transparent"
            >
              <Icon name="CaretDown" size={12} className="rotate-90" />
            </button>
            <p aria-live="polite" className="text-[14px] leading-[20px] font-semibold text-[#222127]">
              {formatMonth(month)}
            </p>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setMonth(addMonths(month, 1))}
              className="flex size-[28px] cursor-pointer items-center justify-center rounded-[8px] hover:bg-[#F3F2F0]"
            >
              <Icon name="CaretDown" size={12} className="-rotate-90" />
            </button>
          </div>

          <div className="mt-[5px] grid grid-cols-7 gap-y-[6px] text-center">
            {WEEKDAYS.map((day) => (
              <span key={day} aria-hidden="true" className="mb-[3px] text-[11.5px] leading-[16px] text-[#83838B]">
                {day}
              </span>
            ))}
            {dates.map((date, i) => {
              const isEnd = date === range?.from || date === range?.to;
              const isBetween = range !== null && range.from < date && date < range.to;
              return (
                <button
                  key={date}
                  type="button"
                  aria-label={formatDay(date)}
                  aria-pressed={isEnd || isBetween}
                  disabled={date < DEMO_TODAY || isTaken(date)}
                  onClick={() => handlePick(date)}
                  style={i === 0 ? { gridColumnStart: blanks + 1 } : undefined}
                  className={`h-[36px] cursor-pointer text-[13px] font-medium disabled:cursor-not-allowed disabled:font-normal disabled:text-[#A8A8B0] ${
                    isEnd
                      ? "bg-[#18171D] font-semibold text-white"
                      : isBetween
                        ? "bg-[#E2E0E6] font-semibold text-[#383444]"
                        : "rounded-[8px] text-[#222127] enabled:hover:bg-[#F3F2F0]"
                  } ${date === range?.from ? "rounded-l-[8px]" : ""} ${
                    date === range?.to ? "rounded-r-[8px]" : ""
                  }`}
                >
                  {Number(date.slice(8))}
                </button>
              );
            })}
          </div>

          {takenThisMonth.map((item) => (
            <p key={item.id} className="mt-[6px] text-[11.5px] leading-[16px] text-[#83838B]">
              {formatShortRange(item.from, item.to)} is already unavailable ({item.reason})
            </p>
          ))}
        </div>

        <p
          role="status"
          className={`mt-[18px] flex min-h-[37px] items-center gap-[9px] rounded-[10px] bg-[#F3F2F0] px-[12px] py-[8px] text-[13px] leading-[18px] ${
            range ? "font-semibold text-[#383444]" : "text-[#6C6C75]"
          }`}
        >
          <Icon name="Calendar-gray" size={14} />
          {range
            ? `${formatDay(range.from)}${dayCount > 1 ? ` – ${formatDay(range.to)}` : ""} · ${dayCount} ${dayCount === 1 ? "day" : "days"} unavailable`
            : "Pick a first day, then a last day"}
        </p>

        <label htmlFor="unavailable-note" className="mt-[17px] block text-[12.5px] leading-[18px] font-semibold text-[#383444]">
          Note for yourself (optional)
        </label>
        <input
          id="unavailable-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={40}
          placeholder="Goa shoot"
          className="mt-[5px] block h-[41px] w-full rounded-[10px] border border-[#EDECE8] bg-white px-[12px] text-[13.5px] text-[#222127] placeholder:text-[#A8A8B0] focus:border-[#18171D] focus:outline-none"
        />

        {calls.length > 0 && (
          <div role="alert" className="mt-[18px] rounded-[12px] bg-[#FFF4E5] px-[16px] pt-[13px] pb-[14px] text-[12.5px] text-[#B4690E]">
            <p className="flex items-center gap-[8px] leading-[19px] font-semibold">
              <Icon name="Warning-red" size={14} />
              {calls.length} booked {calls.length === 1 ? "call falls" : "calls fall"} on these days
            </p>
            {calls.map((call) => (
              <p key={call.name} className="mt-[8px] leading-[19px] text-[#6C6C75]">
                <span className="mr-[9px] font-semibold text-[#222127]">{call.name}</span>
                {formatDay(call.date)} · {formatTime(call.time)} · {call.type}
              </p>
            ))}
            <p className="mt-[9px] max-w-[450px] leading-[19px]">
              These calls stay booked. If you can’t make one, cancel it from Upcoming —
              they’ll get your booking link to pick another time.
            </p>
          </div>
        )}

        <div className="mt-[18px] flex justify-end gap-[9px] text-[14px] font-semibold">
          <button
            type="button"
            onClick={onClose}
            className="h-[40px] cursor-pointer rounded-[11px] border border-[#EDECE8] px-[18px] text-[#222127] hover:bg-[#F3F2F0]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!range}
            className="h-[40px] cursor-pointer rounded-[11px] bg-[#18171D] px-[18px] text-white disabled:cursor-not-allowed disabled:bg-[#EBEAE6] disabled:text-[#A8A8B0]"
          >
            Add unavailable days
          </button>
        </div>
      </form>
    </dialog>
  );
};

export default UnavailableDaysModal;
