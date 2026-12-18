"use client";
import { useState } from "react";
import Icon from "@/components/Icon";
import UnavailableDaysModal from "@/components/UnavailableDaysModal";
import { formatDateRange, type TimeOff } from "@/lib/availability";

type UnavailableDaysProps = {
  timeOff: TimeOff[];
  onChange: (timeOff: TimeOff[]) => void;
};

const UnavailableDays = ({ timeOff, onChange }: UnavailableDaysProps) => {
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = (item: TimeOff) =>
    onChange([...timeOff, item].sort((a, b) => a.from.localeCompare(b.from)));

  return (
    <section className="rounded-[18px] border border-[#EDEDF1] px-[20px] pt-[20px] pb-[21px]">
      <h2 className="text-[15px] leading-[20px] font-semibold text-[#222127]">
        Unavailable days
      </h2>
      <p className="mt-[11px] text-[12px] leading-[16px] text-[#6C6C75]">
        No one can book you on these days. If your AI agent is on, it still takes
        brand calls.
      </p>

      <ul className="mt-[12px] space-y-[8px] empty:hidden">
        {timeOff.map((item) => {
          const { month, days } = formatDateRange(item.from, item.to);
          return (
            <li
              key={item.id}
              className="flex min-h-[54px] items-center rounded-[12px] bg-[#F3F2F0] py-[8px] pr-[8px] pl-[13px]"
            >
              <span className="min-w-[42px] text-center whitespace-nowrap">
                <span className="block text-[10.5px] leading-[14px] text-[#6C6C75] uppercase">
                  {month}
                </span>
                <span className="block text-[15px] leading-[19px] font-semibold text-[#222127]">
                  {days}
                </span>
              </span>
              <span className="ml-[13px] min-w-0 flex-1">
                <span className="block truncate text-[13px] leading-[18px] font-semibold text-[#222127]">
                  {item.reason}
                </span>
                <span className="block text-[12px] leading-[18px] text-[#6C6C75]">
                  Unavailable all day
                </span>
              </span>
              <button
                type="button"
                aria-label={`Remove ${item.reason}, ${month} ${days}`}
                onClick={() => onChange(timeOff.filter(({ id }) => id !== item.id))}
                className="flex size-[20px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] hover:bg-white"
              >
                <Icon name="✕" size={10} />
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={() => setIsAdding(true)}
        className="mt-[13px] h-[34px] w-full cursor-pointer rounded-[10px] border border-[#E8E8EE] text-[13px] font-semibold text-[#222127] hover:bg-[#F3F2F0]"
      >
        Add unavailable days
      </button>

      {isAdding && (
        <UnavailableDaysModal
          timeOff={timeOff}
          onAdd={handleAdd}
          onClose={() => setIsAdding(false)}
        />
      )}
    </section>
  );
};

export default UnavailableDays;
