"use client";
import { useEffect, useId, useRef, useState, type SubmitEvent } from "react";
import Checkbox from "@/components/Checkbox";
import Icon from "@/components/Icon";
import { formatPrice, getStartTime, type CallRequest } from "@/lib/calls";

type DeclineRequestModalProps = {
  request: CallRequest;
  onDecline: () => void;
  onCancel: () => void;
};

const REASONS = [
  "I’m not available then",
  "Not something I offer",
  "Fully booked this week",
  "Other",
];
const MAX_MESSAGE = 300;

// Asks why, before a request is declined and the fan is refunded.
const DeclineRequestModal = ({ request, onDecline, onCancel }: DeclineRequestModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isBackdropPressRef = useRef(false);
  const id = useId();
  const [reason, setReason] = useState(REASONS[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);
  const firstName = request.name.split(" ")[0];
  const price = formatPrice(request.price);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open) dialog?.showModal();
  }, []);

  // UI only: the reason, message and booking link aren't sent anywhere.
  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    onDecline();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onPointerDown={(event) => {
        isBackdropPressRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (isBackdropPressRef.current && event.target === event.currentTarget) onCancel();
        isBackdropPressRef.current = false;
      }}
      className="m-auto w-[540px] max-w-[calc(100vw-32px)] rounded-[18px] bg-white font-[family-name:var(--font-geist)] shadow-[0_16px_48px_rgba(24,23,29,0.2)] backdrop:bg-[#18171D]/45"
    >
      <form onSubmit={handleSubmit} className="px-[20px] pt-[22px] pb-[20px] sm:px-[28px]">
        <div className="flex items-start justify-between gap-[16px]">
          <div>
            <h2 id={`${id}-title`} className="text-[18px] leading-[24px] font-semibold text-[#222127]">
              Decline {firstName}’s request?
            </h2>
            <p className="mt-[2px] text-[12px] leading-[17px] text-[#6C6C75]">
              {request.day} · {getStartTime(request.time)} · {request.type} · {request.minutes} min · {price}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onCancel}
            className="mt-[4px] flex size-[24px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] hover:bg-[#F4F5FA]"
          >
            <Icon name="✕" size={10} />
          </button>
        </div>

        <fieldset className="mt-[18px]">
          <legend className="text-[13px] leading-[18px] font-medium text-[#383444]">Reason</legend>
          <div className="mt-[8px] flex flex-wrap gap-[8px]">
            {REASONS.map((option) => (
              <label
                key={option}
                className={`flex h-[32px] cursor-pointer items-center rounded-full border px-[13px] text-[12.5px] font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#18171D] ${
                  reason === option
                    ? "border-[#18171D] bg-[#18171D] text-white"
                    : "border-[#E8E8EE] bg-white text-[#383444] hover:bg-[#F4F5FA]"
                }`}
              >
                <input
                  type="radio"
                  name={`${id}-reason`}
                  value={option}
                  checked={reason === option}
                  onChange={() => setReason(option)}
                  className="sr-only"
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>

        <label htmlFor={`${id}-message`} className="mt-[20px] block text-[13px] leading-[18px] font-medium text-[#383444]">
          Message for {firstName} <span className="ml-[4px] font-normal text-[#A8A8B0]">(optional)</span>
        </label>
        <p id={`${id}-hint`} className="mt-[2px] text-[12px] leading-[17px] text-[#83838B]">
          {firstName} will see this. A short note on why helps.
        </p>
        <div className="relative mt-[10px]">
          <textarea
            id={`${id}-message`}
            rows={3}
            maxLength={MAX_MESSAGE}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            aria-describedby={`${id}-hint ${id}-count`}
            placeholder={`e.g. “So sorry ${firstName}, I’m travelling that day — would love to chat another time!”`}
            className="block w-full resize-none rounded-[10px] border border-[#E3E2E6] px-[14px] pt-[10px] pb-[26px] text-[13px] leading-[20px] text-[#222127] outline-none placeholder:text-[#A8A8B0] focus:border-[#18171D]"
          />
          <span id={`${id}-count`} className="pointer-events-none absolute right-[12px] bottom-[8px] text-[11px] text-[#A8A8B0]">
            {message.length} / {MAX_MESSAGE}
          </span>
        </div>

        <label className="mt-[14px] flex cursor-pointer gap-[12px]">
          <Checkbox checked={sendLink} onChange={() => setSendLink(!sendLink)} size={18} />
          <span>
            <span className="block text-[13px] leading-[18px] font-medium text-[#222127]">
              Send my booking link so {firstName} can pick another time
            </span>
            <span className="block text-[12px] leading-[17px] text-[#83838B]">
              They’ll see your open times for the next 30 days.
            </span>
          </span>
        </label>

        <p className="mt-[16px] flex items-center gap-[10px] rounded-[10px] bg-[#F4F5FA] px-[12px] py-[10px] text-[12px] leading-[17px] text-[#5F5F69]">
          <Icon name="CreditCard" size={13} />
          {firstName} gets {price} back automatically. The slot opens up for others.
        </p>

        <div className="mt-[20px] flex justify-end gap-[10px]">
          <button
            type="button"
            onClick={onCancel}
            className="h-[38px] cursor-pointer rounded-[10px] border border-[#E8E8EE] bg-white px-[18px] text-[13px] font-semibold text-[#222127] hover:bg-[#F4F5FA]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-[38px] cursor-pointer rounded-[10px] bg-[#D94848] px-[18px] text-[13px] font-semibold text-white hover:bg-[#C93E3E]"
          >
            Decline request
          </button>
        </div>
      </form>
    </dialog>
  );
};

export default DeclineRequestModal;
