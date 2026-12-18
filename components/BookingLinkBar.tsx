"use client";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { useProfile } from "@/lib/profile";

const BookingLinkBar = () => {
  const profile = useProfile();
  const [isCopied, setIsCopied] = useState(false);
  const link = `creator.link/${profile?.username ?? "aisha"}`;

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${link}`);
      setIsCopied(true);
    } catch {
      // The browser can block clipboard access; the link stays on screen.
    }
  };

  return (
    <div className="fixed right-[16px] bottom-[15px] z-30 flex h-[54px] max-w-[calc(100vw-32px)] items-center rounded-full border border-[#EDEDF1] bg-white pr-[8px] pl-[16px] shadow-[0_8px_24px_rgba(24,23,29,0.14)] sm:right-[29px]">
      <Icon name="Globe" size={16} />
      <div className="mr-[10px] ml-[9px] min-w-0">
        <p className="text-[11.5px] leading-[15px] text-[#6C6C75]">
          Your booking page
        </p>
        <p className="truncate text-[13px] leading-[16px] font-semibold text-[#222127]">
          {link}
        </p>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        aria-live="polite"
        className="h-[36px] min-w-[63px] shrink-0 cursor-pointer rounded-full border border-[#E8E8EE] px-[14px] text-[13px] font-semibold text-[#222127] hover:bg-[#F3F2F0]"
      >
        {isCopied ? "Copied" : "Copy"}
      </button>
      {/* Does nothing until the public booking page is designed. */}
      <button
        type="button"
        className="ml-[10px] flex h-[34px] shrink-0 cursor-pointer items-center gap-[8px] rounded-full bg-[#18171D] px-[15px] text-[13px] font-semibold text-white"
      >
        <Icon name="ArrowUpRight" size={14} className="invert" />
        Open
      </button>
    </div>
  );
};

export default BookingLinkBar;
