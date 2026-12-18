"use client";
import { useState } from "react";
import Icon from "@/components/Icon";
import TimePicker from "@/components/TimePicker";
import {
  getEndOptions,
  getLatestEnd,
  getStartOptions,
  type Slot,
} from "@/lib/availability";

type HoursEditorProps = {
  initialSlot: Slot;
  // The day's other hours, which the new ones can't overlap.
  otherSlots: Slot[];
  onConfirm: (slot: Slot) => void;
  onCancel: () => void;
  // Only for hours that already exist.
  onRemove?: () => void;
};

const HoursEditor = ({ initialSlot, otherSlots, onConfirm, onCancel, onRemove }: HoursEditorProps) => {
  const [slot, setSlot] = useState(initialSlot);

  const handleStartChange = (start: number) => {
    const latestEnd = getLatestEnd(start, otherSlots);
    const isEndValid = slot.end > start && slot.end <= latestEnd;
    setSlot({ start, end: isEndValid ? slot.end : Math.min(start + 120, latestEnd) });
  };

  return (
    <div className="flex w-full flex-wrap items-center gap-x-[12px] gap-y-[6px]">
      <div
        role="group"
        aria-label={onRemove ? "Edit hours" : "Add hours"}
        onKeyDown={(event) => event.key === "Escape" && onCancel()}
        className="flex h-[42px] w-fit items-center gap-[7px] rounded-[10px] bg-[#F3F2F0] px-[5px]"
      >
        <TimePicker
          label="Start time"
          value={slot.start}
          options={getStartOptions(otherSlots)}
          onChange={handleStartChange}
          defaultOpen
        />
        <span aria-hidden="true" className="text-[13px] text-[#6C6C75]">–</span>
        <TimePicker
          label="End time"
          value={slot.end}
          options={getEndOptions(slot.start, otherSlots)}
          onChange={(end) => setSlot({ ...slot, end })}
        />
        <button
          type="button"
          aria-label="Confirm hours"
          onClick={() => onConfirm(slot)}
          className="flex size-[29px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-[#18171D]"
        >
          <Icon name="Check-white" size={14} />
        </button>
        <button
          type="button"
          aria-label="Cancel"
          onClick={onCancel}
          className="flex size-[29px] shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-[#EAE9E5] hover:bg-white"
        >
          <Icon name="✕" size={8} />
        </button>
      </div>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="cursor-pointer text-[13px] font-medium text-[#E04F4A]"
        >
          Remove
        </button>
      )}
    </div>
  );
};

export default HoursEditor;
