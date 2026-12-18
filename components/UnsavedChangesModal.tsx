"use client";
import { useEffect, useRef } from "react";

type UnsavedChangesModalProps = {
  message: string;
  saveLabel: string;
  stayLabel: string;
  isSaving: boolean;
  onDiscard: () => void;
  onSave: () => void;
  onStay: () => void;
};

const UnsavedChangesModal = ({
  message,
  saveLabel,
  stayLabel,
  isSaving,
  onDiscard,
  onSave,
  onStay,
}: UnsavedChangesModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isBackdropPressRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open) dialog?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="unsaved-title"
      aria-describedby="unsaved-message"
      // Escape and backdrop clicks keep editing, the safe choice.
      onCancel={(event) => {
        event.preventDefault();
        if (!isSaving) onStay();
      }}
      onPointerDown={(event) => {
        isBackdropPressRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (isBackdropPressRef.current && event.target === event.currentTarget && !isSaving) {
          onStay();
        }
        isBackdropPressRef.current = false;
      }}
      className="m-auto w-[440px] max-w-[calc(100vw-32px)] rounded-[18px] bg-white px-[20px] pt-[24px] pb-[20px] font-[family-name:var(--font-geist)] shadow-[0_16px_48px_rgba(24,23,29,0.2)] backdrop:bg-[#18171D]/45 sm:px-[24px]"
    >
      <h2 id="unsaved-title" className="text-[16px] leading-[22px] font-semibold text-[#222127]">
        Save changes to availability?
      </h2>
      <p id="unsaved-message" className="mt-[8px] text-[13px] leading-[19px] text-[#6C6C75]">
        {message}
      </p>
      <div className="mt-[16px] flex gap-[11px] text-[13.5px] font-semibold">
        <button
          type="button"
          onClick={onDiscard}
          disabled={isSaving}
          className="h-[40px] flex-1 cursor-pointer rounded-[10px] border border-[#EDECE8] text-[#222127] hover:bg-[#F3F2F0] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Discard
        </button>
        <button
          type="button"
          autoFocus
          onClick={onSave}
          disabled={isSaving}
          className="h-[40px] flex-1 cursor-pointer rounded-[10px] bg-[#18171D] text-white disabled:cursor-wait disabled:bg-[#353241] disabled:text-[#C1C1C5]"
        >
          {isSaving ? "Saving…" : saveLabel}
        </button>
      </div>
      <button
        type="button"
        onClick={onStay}
        disabled={isSaving}
        className="mx-auto mt-[12px] block cursor-pointer px-[8px] py-[4px] text-[13px] font-semibold text-[#383444] hover:text-[#18171D] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {stayLabel}
      </button>
    </dialog>
  );
};

export default UnsavedChangesModal;
