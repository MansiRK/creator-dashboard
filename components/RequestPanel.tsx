"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { ClockIcon, VideoIcon, PhoneIcon } from "@/components/CallIcons";
import Icon from "@/components/Icon";
import { formatPrice, type CallRequest } from "@/lib/calls";

type RequestPanelProps = {
  request: CallRequest;
  onAccept: () => void;
  onDecline: () => void;
  onClose: () => void;
};

// The full call request, in a panel on the right of the page.
const RequestPanel = ({ request, onAccept, onDecline, onClose }: RequestPanelProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isBackdropPressRef = useRef(false);
  const firstName = request.name.split(" ")[0];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open) dialog?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="request-panel-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // Close on a full click on the backdrop, so the release doesn't land on
      // the page behind.
      onPointerDown={(event) => {
        isBackdropPressRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (isBackdropPressRef.current && event.target === event.currentTarget) onClose();
        isBackdropPressRef.current = false;
      }}
      className="my-0 mr-0 ml-auto h-dvh max-h-dvh w-[480px] max-w-full bg-white font-[family-name:var(--font-geist)] shadow-[0_0_48px_rgba(24,23,29,0.18)] backdrop:bg-[#18171D]/30"
    >
      <div className="flex h-full flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto px-[20px] pt-[24px] pb-[24px] sm:px-[28px]">
          <div className="flex items-start gap-[14px] border-b border-[#EDEDF1] pb-[20px]">
            <span
              aria-hidden="true"
              className="flex size-[44px] shrink-0 items-center justify-center rounded-full bg-[#F4F5FA] text-[15px] font-semibold text-[#383444]"
            >
              {request.name.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="request-panel-title" className="text-[17px] leading-[23px] font-semibold text-[#222127]">
                {request.name}
              </h2>
              <p className="text-[12px] leading-[18px] text-[#83838B]">
                {request.handle} · Fan since {request.fanSince}
              </p>
              <p className="mt-[6px] flex flex-wrap gap-[6px] text-[11px] leading-[20px] font-medium">
                <span className="rounded-[6px] bg-[#F4F5FA] px-[8px] text-[#383444]">{request.note}</span>
                <span className="flex items-center gap-[5px] rounded-full bg-[#FFF4E5] px-[9px] text-[#C27A1A]">
                  <ClockIcon />
                  Respond in {request.respondIn}
                </span>
              </p>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="flex size-[24px] shrink-0 cursor-pointer items-center justify-center rounded-[6px] hover:bg-[#F4F5FA]"
            >
              <Icon name="✕" size={10} />
            </button>
          </div>

          <dl className="mt-[20px] grid gap-[18px]">
            <Detail
              icon={request.type === "Video" ? <VideoIcon size={14} /> : <PhoneIcon size={14} />}
              label="Call"
              value={`${request.type} call · ${request.minutes} min`}
            />
            <Detail
              icon={<Icon name="Calendar-gray" size={14} />}
              label="When"
              value={`${request.day} · ${request.time} IST`}
              note={
                request.otherRequests
                  ? `${request.otherRequests} other ${request.otherRequests === 1 ? "request" : "requests"} for this time — the first one you accept gets the slot`
                  : undefined
              }
            />
            <Detail
              icon={<Icon name="CreditCard" size={14} />}
              label="Payment"
              value={`${formatPrice(request.price)} paid`}
              note={`Held safely until you accept. Refunded to ${firstName} automatically if you decline.`}
            />
          </dl>

          <div className="mt-[22px] rounded-[12px] bg-[#F4F5FA] px-[16px] py-[14px]">
            <p className="text-[11.5px] leading-[16px] font-medium text-[#6C6C75]">Message from {firstName}</p>
            <p className="mt-[6px] text-[13px] leading-[20px] text-[#383444]">“{request.message}”</p>
          </div>
        </div>

        <div className="flex justify-end gap-[8px] border-t border-[#EDEDF1] px-[20px] py-[16px] sm:px-[28px]">
          <button
            type="button"
            onClick={onDecline}
            className="h-[34px] cursor-pointer rounded-[9px] border border-[#F0B9B9] bg-white px-[16px] text-[13px] font-semibold text-[#D94848] hover:bg-[#FFF5F5]"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="h-[34px] cursor-pointer rounded-[9px] bg-[#18171D] px-[16px] text-[13px] font-semibold text-white"
          >
            Accept
          </button>
        </div>
      </div>
    </dialog>
  );
};

type DetailProps = { icon: ReactNode; label: string; value: string; note?: string };

const Detail = ({ icon, label, value, note }: DetailProps) => (
  <div className="flex gap-[12px]">
    <span className="flex size-[28px] shrink-0 items-center justify-center rounded-[8px] bg-[#F4F5FA] text-[#5F5F69]">
      {icon}
    </span>
    <div className="min-w-0">
      <dt className="text-[11.5px] leading-[16px] text-[#83838B]">{label}</dt>
      <dd className="text-[14px] leading-[20px] font-semibold text-[#222127]">{value}</dd>
      {note && <dd className="mt-[2px] text-[12px] leading-[17px] text-[#83838B]">{note}</dd>}
    </div>
  </div>
);

export default RequestPanel;
