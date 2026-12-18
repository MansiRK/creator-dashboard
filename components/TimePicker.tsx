"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Icon from "@/components/Icon";
import { formatTime, type TimeOption } from "@/lib/availability";
import { useClickOutside } from "@/lib/useClickOutside";

type TimePickerProps = {
  label: string;
  value: number;
  options: TimeOption[];
  onChange: (time: number) => void;
  defaultOpen?: boolean;
};

const ROW_HEIGHT = 33;

const TimePicker = ({ label, value, options, onChange, defaultOpen = false }: TimePickerProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useClickOutside(wrapperRef, isOpen, () => setIsOpen(false));

  // Show the chosen time third in the list, so earlier times are visible too.
  useEffect(() => {
    const list = listRef.current;
    if (!isOpen || !list) return;
    const selected = list.querySelector<HTMLElement>("[aria-selected=true]");
    if (!selected) return;
    const index = Array.from(list.children).indexOf(selected);
    list.scrollTop = (index - 2) * ROW_HEIGHT;
    selected.focus({ preventScroll: true });
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!isOpen) return;
    if (event.key === "Escape") {
      // Close only this list, not the hours being edited.
      event.stopPropagation();
      close();
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const items = Array.from(
        listRef.current?.querySelectorAll<HTMLElement>("button:enabled") ?? [],
      );
      const current = items.findIndex((item) => item === document.activeElement);
      items[current + (event.key === "ArrowDown" ? 1 : -1)]?.focus();
    }
  };

  return (
    <div ref={wrapperRef} onKeyDown={handleKeyDown} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`${label}, ${formatTime(value)}`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex h-[34px] min-w-[91px] cursor-pointer items-center justify-between gap-[7px] rounded-[9px] border-[1.5px] bg-white px-[10px] text-[13px] font-medium whitespace-nowrap text-[#222127] ${
          isOpen ? "border-[#18171D]" : "border-transparent"
        }`}
      >
        {formatTime(value)}
        <Icon name="CaretDown" size={10} />
      </button>

      {isOpen && (
        <div className="absolute top-[calc(100%+8px)] left-0 z-40 w-[188px] rounded-[12px] bg-white p-[6px] shadow-[0_0_0_1px_rgba(24,23,29,0.05),0_12px_32px_rgba(24,23,29,0.16)]">
          <div
            ref={listRef}
            role="listbox"
            aria-label={label}
            className="flex max-h-[198px] flex-col overflow-y-auto [scrollbar-width:none]"
          >
            {options.map(({ time, isDisabled, isInUse }) => (
              <button
                key={time}
                type="button"
                role="option"
                aria-selected={time === value}
                disabled={isDisabled}
                onClick={() => {
                  onChange(time);
                  close();
                }}
                className="my-[1px] flex h-[31px] w-full shrink-0 cursor-pointer items-center justify-between rounded-[8px] px-[10px] text-[13px] font-medium text-[#383444] hover:bg-[#F3F2F0] focus-visible:bg-[#F3F2F0] focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-transparent disabled:font-normal disabled:text-[#B4B4BC] aria-selected:bg-[#F3F2F0] aria-selected:font-semibold aria-selected:text-[#222127]"
              >
                {formatTime(time)}
                {isInUse && <span className="text-[11px]">In use</span>}
                {time === value && <Icon name="Check" size={12} />}
              </button>
            ))}
          </div>
          <p className="border-t border-[#EDECE8] pt-[5px] pb-[3px] text-[11px] leading-[14px] text-[#83838B]">
            Times already in your hours are greyed out.
          </p>
        </div>
      )}
    </div>
  );
};

export default TimePicker;
