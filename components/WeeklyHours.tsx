"use client";
import { useState } from "react";
import Checkbox from "@/components/Checkbox";
import CopyHours from "@/components/CopyHours";
import HoursEditor from "@/components/HoursEditor";
import Icon from "@/components/Icon";
import {
  DEFAULT_SLOT,
  formatSlot,
  getNewSlot,
  type Day,
  type Slot,
} from "@/lib/availability";

type WeeklyHoursProps = {
  days: Day[];
  onChange: (days: Day[]) => void;
};

// "slot" is null while adding new hours.
type Editing = { day: number; slot: number | null };

const WeeklyHours = ({ days, onChange }: WeeklyHoursProps) => {
  const [editing, setEditing] = useState<Editing | null>(null);

  const updateDay = (index: number, changes: Partial<Day>) => {
    onChange(days.map((day, i) => (i === index ? { ...day, ...changes } : day)));
    setEditing(null);
  };

  const handleToggle = (index: number) => {
    const { enabled, slots } = days[index];
    updateDay(index, {
      enabled: !enabled,
      slots: slots.length > 0 ? slots : [DEFAULT_SLOT],
    });
  };

  const handleConfirm = (index: number, otherSlots: Slot[], slot: Slot) =>
    updateDay(index, {
      slots: [...otherSlots, slot].sort((a, b) => a.start - b.start),
    });

  const handleCopy = (index: number, targets: number[]) => {
    const { enabled, slots } = days[index];
    onChange(
      days.map((day, i) => (targets.includes(i) ? { ...day, enabled, slots } : day)),
    );
    setEditing(null);
  };

  return (
    <section className="rounded-[18px] border border-[#EDEDF1] px-[16px] py-[24px] sm:px-[24px]">
      <h2 className="text-[16px] leading-[21px] font-semibold text-[#222127]">
        Weekly hours
      </h2>
      <p className="mt-[5px] text-[13px] leading-[18px] text-[#6C6C75]">
        Set when you’re free. Fans and brands book from these hours — you approve
        every request. Brand calls follow your AI agent’s hours while it’s on.
      </p>

      <ul className="mt-[16px]">
        {days.map((day, index) => {
          const isEditing = editing?.day === index;
          const otherSlots = isEditing
            ? day.slots.filter((_, i) => i !== editing.slot)
            : day.slots;
          const newSlot = getNewSlot(day.slots);

          return (
            <li
              key={day.name}
              className="relative flex flex-wrap items-center gap-y-[10px] border-b border-[#EDEDF1] py-[12px] last:border-b-0 sm:flex-nowrap"
            >
              <label
                className={`flex w-[152px] shrink-0 cursor-pointer items-center gap-[15px] text-[14px] leading-[20px] xl:max-[84rem]:w-[128px] ${
                  day.enabled ? "font-semibold text-[#222127]" : "text-[#83838B]"
                }`}
              >
                <Checkbox checked={day.enabled} onChange={() => handleToggle(index)} />
                {day.name}
              </label>

              {day.enabled ? (
                <div className="flex flex-wrap items-center gap-[8px] max-sm:order-last max-sm:w-full sm:flex-1">
                  {day.slots.map(
                    (slot, slotIndex) =>
                      !(isEditing && editing.slot === slotIndex) && (
                        <button
                          key={slot.start}
                          type="button"
                          aria-label={`Edit ${day.name}, ${formatSlot(slot)}`}
                          onClick={() => setEditing({ day: index, slot: slotIndex })}
                          className="h-[33px] cursor-pointer rounded-[9px] border border-[#E3E2DC] px-[12px] text-[13px] font-medium whitespace-nowrap text-[#222127] hover:bg-[#F3F2F0]"
                        >
                          {formatSlot(slot)}
                        </button>
                      ),
                  )}
                  {isEditing ? (
                    <HoursEditor
                      key={editing.slot}
                      initialSlot={
                        editing.slot === null
                          ? (newSlot ?? DEFAULT_SLOT)
                          : day.slots[editing.slot]
                      }
                      otherSlots={otherSlots}
                      onConfirm={(slot) => handleConfirm(index, otherSlots, slot)}
                      onCancel={() => setEditing(null)}
                      onRemove={
                        editing.slot === null
                          ? undefined
                          : () =>
                              updateDay(index, {
                                slots: otherSlots,
                                // A day with no hours left is unavailable.
                                enabled: otherSlots.length > 0,
                              })
                      }
                    />
                  ) : (
                    <button
                      type="button"
                      aria-label={`Add hours on ${day.name}`}
                      onClick={() => setEditing({ day: index, slot: null })}
                      disabled={!newSlot}
                      className="flex size-[30px] cursor-pointer items-center justify-center rounded-[8px] border border-[#EDEDF1] hover:bg-[#F3F2F0] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Icon name="+" size={8} />
                    </button>
                  )}
                </div>
              ) : (
                <span className="text-[13px] leading-[20px] text-[#83838B]">
                  Unavailable
                </span>
              )}

              <CopyHours
                days={days}
                index={index}
                onCopy={(targets) => handleCopy(index, targets)}
              />
            </li>
          );
        })}
      </ul>

      <div className="mt-[17px] flex gap-[9px] rounded-[12px] bg-[#F3F2F0] px-[14px] py-[11px] text-[12px] leading-[18px] text-[#383444]">
        <Icon name="Shield" size={14} className="mt-[2px] self-start" />
        <p>
          Changes to your hours only apply to new bookings — calls already booked
          won’t change. Every request needs your approval, and unanswered requests
          expire after 48h or 2h before the call.
        </p>
      </div>
    </section>
  );
};

export default WeeklyHours;
