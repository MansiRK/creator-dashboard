"use client";
import { useEffect, useRef, useState } from "react";
import Checkbox from "@/components/Checkbox";
import { formatSlot, hasSameHours, type Day } from "@/lib/availability";
import { useClickOutside } from "@/lib/useClickOutside";

type CopyHoursProps = {
  days: Day[];
  // The day to copy from.
  index: number;
  onCopy: (targets: number[]) => void;
};

const WEEKDAYS = [0, 1, 2, 3, 4];

// "Mon", "Mon and Wed", "Mon, Wed and Thu"
const joinDays = (days: Day[]) => {
  const names = days.map((day) => day.name.slice(0, 3));
  const last = names.pop();
  return names.length > 0 ? `${names.join(", ")} and ${last}` : last;
};

const CopyHours = ({ days, index, onCopy }: CopyHoursProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [targets, setTargets] = useState<number[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const day = days[index];

  const isSame = (i: number) => hasSameHours(days[i], day);
  const others = days.map((_, i) => i).filter((i) => i !== index);
  const sameDays = others.filter(isSame).map((i) => days[i]);
  const isOne = sameDays.length === 1;

  useClickOutside(wrapperRef, isOpen, () => setIsOpen(false));

  useEffect(() => {
    if (isOpen) popoverRef.current?.focus();
  }, [isOpen]);

  const handleOpen = () => {
    // From a weekday, suggest the weekdays with other hours. If they all match
    // already, suggest the next open day instead.
    const different = others.filter((i) => !isSame(i));
    const weekdays = different.filter((i) => WEEKDAYS.includes(i));
    const openDays = different.filter((i) => days[i].enabled);
    if (!WEEKDAYS.includes(index)) setTargets([]);
    else setTargets(weekdays.length > 0 ? weekdays : openDays.slice(0, 1));
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleToggle = (target: number) =>
    setTargets(
      targets.includes(target)
        ? targets.filter((i) => i !== target)
        : [...targets, target],
    );

  return (
    <div ref={wrapperRef} className="ml-auto shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Copy ${day.name} hours to other days`}
        aria-expanded={isOpen}
        onClick={isOpen ? close : handleOpen}
        className={`cursor-pointer text-[13px] leading-[20px] hover:text-[#222127] ${
          isOpen ? "font-semibold text-[#222127]" : "text-[#83838B]"
        }`}
      >
        Copy
      </button>

      {isOpen && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label={`Copy ${day.name}’s hours`}
          tabIndex={-1}
          onKeyDown={(event) => event.key === "Escape" && close()}
          // The last rows open upwards, to stay on screen.
          className={`absolute right-0 z-40 w-[280px] rounded-[14px] bg-white px-[16px] pt-[16px] pb-[18px] shadow-[0_0_0_1px_rgba(24,23,29,0.05),0_12px_32px_rgba(24,23,29,0.16)] outline-none ${
            index > 3 ? "bottom-[calc(100%-6px)]" : "top-[calc(100%+27px)]"
          }`}
        >
          <h3 className="text-[14px] leading-[20px] font-semibold text-[#222127]">
            Copy {day.name}’s hours to
          </h3>
          <p className="mt-[7px] text-[12px] leading-[17px] text-[#6C6C75]">
            {day.enabled ? day.slots.map(formatSlot).join(", ") : "Unavailable"}
          </p>
          {sameDays.length > 0 && (
            <p className="mt-[9px] rounded-[10px] bg-[#F3F2F0] px-[10px] py-[8px] text-[12px] leading-[16px] text-[#5F5F69]">
              {joinDays(sameDays)}{" "}
              {day.enabled
                ? `already ${isOne ? "has" : "have"} these hours`
                : `${isOne ? "is" : "are"} already unavailable`}{" "}
              — nothing to copy there.
            </p>
          )}
          <div className="mt-[5px]">
            {others.map((i) => {
              const target = days[i];
              const isMatch = isSame(i);
              let hint = "";
              if (isMatch) hint = day.enabled ? "Same hours" : "Already off";
              else if (target.enabled !== day.enabled) {
                hint = day.enabled ? "Turns it on" : "Turns it off";
              }
              return (
                <label
                  key={target.name}
                  className={`flex h-[36px] items-center gap-[10px] text-[13px] font-medium ${
                    isMatch
                      ? "cursor-not-allowed text-[#83838B]"
                      : "cursor-pointer text-[#383444]"
                  }`}
                >
                  <Checkbox
                    size={18}
                    checked={isMatch || targets.includes(i)}
                    isDisabled={isMatch}
                    onChange={() => handleToggle(i)}
                  />
                  {target.name}
                  {hint && (
                    <span className="ml-auto text-[11.5px] font-normal text-[#83838B]">
                      {hint}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
          <p className="mt-[4px] text-[11.5px] leading-[16px] text-[#83838B]">
            Replaces the hours on the days you pick.
          </p>
          <div className="mt-[9px] flex justify-end gap-[8px] text-[13px] font-semibold">
            <button
              type="button"
              onClick={close}
              className="h-[34px] cursor-pointer rounded-[10px] border border-[#EDECE8] px-[14px] text-[#222127] hover:bg-[#F3F2F0]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={targets.length === 0}
              onClick={() => {
                onCopy(targets);
                close();
              }}
              className="h-[34px] cursor-pointer rounded-[10px] bg-[#18171D] px-[14px] text-white disabled:cursor-not-allowed disabled:bg-[#EBEAE6] disabled:text-[#A8A8B0]"
            >
              {targets.length === 0 && "Copy"}
              {targets.length === 1 && `Copy to ${days[targets[0]].name}`}
              {targets.length > 1 && `Copy to ${targets.length} days`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CopyHours;
