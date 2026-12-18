"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Profile } from "@/lib/profile";

type WebsitePreviewProps = {
  profile: Profile | null;
  accent: string;
  fontClassName: string;
};

// The width the site is laid out at. Narrower previews show it scaled down.
const SITE_WIDTH = 680;

const HIGHLIGHTS = ["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"];

const PLANS = [
  { name: "Community", price: "₹199", perks: "Community posts & Lives" },
  { name: "Inner Circle", price: "₹599", perks: "Everything + 1:1 access" },
];

// A miniature, non-interactive picture of the creator's site, so the sizes
// are much smaller than normal UI text.
const WebsitePreview = ({
  profile,
  accent,
  fontClassName,
}: WebsitePreviewProps) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const observer = new ResizeObserver(() =>
      setScale(Math.min(1, viewport.clientWidth / SITE_WIDTH)),
    );
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  const name = profile ? `${profile.firstName} ${profile.lastName}` : "Maya Chen";

  return (
    <section
      aria-label="Website preview"
      style={{ "--accent": accent } as CSSProperties}
      className="flex h-[560px] flex-col sm:h-[767px] overflow-hidden rounded-[16px] border border-[#E3E2E6] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
    >
      <div className="flex h-[43px] shrink-0 items-center gap-[6px] bg-[#F0EFEB] px-[15px]">
        <span className="size-[9px] rounded-full bg-[#D4D3CF]" />
        <span className="size-[9px] rounded-full bg-[#D4D3CF]" />
        <span className="size-[9px] rounded-full bg-[#D4D3CF]" />
        <span className="ml-[2px] truncate rounded-full bg-white px-[12px] text-[12px] leading-[25px] text-[#6C6C75]">
          creators.app/{profile?.username ?? "aanya"}
        </span>
      </div>

      <div
        ref={viewportRef}
        className={`min-h-0 flex-1 overflow-auto text-[#383444] [&::-webkit-scrollbar]:size-[9px] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#8B8B94] [&::-webkit-scrollbar-track]:bg-[#D9D9D9] ${fontClassName}`}
      >
        <div className="min-w-[680px]" style={{ zoom: scale }}>
          <div className="flex h-[40px] items-center border-b border-[#F3F2F4] pr-[22px] pl-[21px] text-[9.3px] font-medium">
            <span className="border-b border-[#383444] leading-[15px]">Home</span>
            <span className="ml-[19px]">Exclusive</span>
            <span className="ml-auto">Log in</span>
            <span className="ml-[13px] flex h-[28px] w-[46px] items-center justify-center rounded-[4px] bg-(--accent) text-white">
              Join
            </span>
            <span className="ml-[9px] flex size-[18px] items-center justify-center rounded-full bg-[#F7F6F4]">
              <Image src="/images/icons/PaperPlaneTilt.png" alt="" width={9} height={9} unoptimized />
            </span>
          </div>

          <div className="grid grid-cols-[minmax(0,212fr)_minmax(0,304fr)_minmax(0,166fr)] items-start gap-[12.5px] px-[43px] pt-[28px] pb-[28px]">
            <div>
              <div className="overflow-hidden rounded-[12px] bg-[#F0EFEB] text-center">
                <Image
                  src="/images/Hero Image · Creator Upload.png"
                  alt=""
                  width={211}
                  height={220}
                  loading="eager"
                  unoptimized
                  className="h-[221px] w-full rounded-[12px] object-cover"
                />
                <Image
                  src={profile?.photo ?? "/images/hero-profile.jpg"}
                  alt=""
                  width={60}
                  height={60}
                  unoptimized={Boolean(profile)}
                  className="relative mx-auto -mt-[30px] size-[60px] rounded-full border-2 border-(--accent) object-cover"
                />
                <p className="mt-[3px] flex items-center justify-center gap-[4px] px-[12px] text-[13px] leading-[18px] font-semibold">
                  <span className="truncate">{name}</span>
                  <Image src="/images/icons/SealCheck.png" alt="" width={10} height={10} unoptimized className="shrink-0" />
                </p>
                <p className="mt-[7px] px-[10px] text-[7.69px] leading-[10.3px] text-[#6C6C75]">
                  Yoga teacher &amp; wellness coach · slow living advocate. Sharing
                  what&apos;s helping me build a life that feels good, one mindful
                  step at a time{" "}
                  <span className="font-semibold text-(--accent) text-[7.14px]">see more</span>
                </p>
                <div className="mt-[7px] flex gap-[5px] px-[12px] text-[9.5px] leading-[27px] font-medium">
                  <span className="flex-1 rounded-[4px] bg-(--accent) text-white">
                    Send Enquiry
                  </span>
                  <span className="flex flex-1 items-center justify-center gap-[5px] rounded-[6px] bg-white">
                    Connect
                    <Image src="/images/icons/CaretDown.png" alt="" width={9} height={9} unoptimized />
                  </span>
                </div>
              </div>

              <div className="mt-[14px] overflow-hidden rounded-[10px] bg-[#F0EFEB] pt-[6px] pb-[6px] pl-[7px]">
                <p className="text-[10px] leading-[14px] font-semibold">Highlights</p>
                <div className="mt-[9px] flex gap-[2.5px]">
                  {HIGHLIGHTS.map((highlight) => (
                    <span key={highlight} className="w-[35px] shrink-0 text-center text-[6.5px] leading-[10px]">
                      <Image
                        src="/images/icons/profile-dummy.png"
                        alt=""
                        width={35}
                        height={35}
                        className="rounded-[8px]"
                      />
                      {highlight}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="text-[8.5px] leading-[11px] font-medium">
              <div className="flex gap-[7px] text-[8px] leading-[19px]">
                <span className="rounded-full border border-[#383444] bg-[#383444] px-[8px] text-white">All</span>
                <span className="rounded-full border border-[#EFEEF0] px-[8px]">Members Only</span>
                <span className="rounded-full border border-[#EFEEF0] px-[8px]">Public</span>
              </div>
              <p className="mt-[8px] font-semibold">Recent</p>
              <p className="mt-[10px] flex items-center gap-[3px] text-[7.5px] font-normal text-[#6C6C75]">
                <Image src="/images/icons/PushPin.png" alt="" width={9} height={9} unoptimized />
                Pinned · 1h ago
              </p>
              <div className="mt-[7px] grid h-[187px] grid-cols-[176fr_62fr_62fr] grid-rows-2 gap-[2px] overflow-hidden rounded-[10px]">
                <Placeholder className="row-span-2" />
                <Placeholder />
                <Placeholder />
                <Placeholder />
                <span className="flex items-center justify-center bg-[#53524E] text-[13px] text-white">
                  +3
                </span>
              </div>
              <p className="mt-[8px]">Sunday market haul + what&apos;s in my studio bag this week</p>

              <Divider />
              <TimeAgo>2h ago</TimeAgo>
              <p className="mt-[5px] text-[8.79px]">
                Three things I wish someone told me before my first year of teaching
                yoga: your body will not look like your students&apos; bodies, rest is a
                practice not a reward, and the...
              </p>
              <p className="mt-[4px] text-[7.5px] font-semibold">see more</p>

              <Divider />
              <TimeAgo>5h ago</TimeAgo>
              <TwoPhotoPost />
              <p className="mt-[10px]">Studio shoot</p>

              <Divider />
              <TimeAgo>18h ago</TimeAgo>
              <TwoPhotoPost />
              <p className="mt-[10px]">Slow mornings</p>
            </div>

            <div>
              <div className="relative flex h-[154px] flex-col items-start overflow-hidden rounded-[12px] bg-linear-135 from-(--accent) to-[#1C1829] to-65% p-[11px] text-white">
                <span className="absolute -top-[42px] -right-[40px] size-[118px] rounded-full bg-white/10" />
                <span className="flex items-center gap-[3px] rounded-[3px] bg-white/15 px-[5px] text-[6.5px] leading-[13px] font-medium">
                  <span className="size-[3px] rounded-full bg-[#FF5A4F]" />
                  UPCOMING EVENT
                </span>
                <p className="mt-auto max-w-[125px] text-[11px] leading-[14px] font-medium">
                  Live Q&amp;A: Building a Slow Morning Routine
                </p>
                <p className="mt-[2px] text-[6.5px] leading-[9px] text-white/70">
                  Sun, Jun 14 · 7:00 PM IST
                </p>
                <span className="mt-[4px] rounded-[4px] bg-white px-[9px] text-[8px] leading-[19px] font-medium text-[#383444]">
                  Set Reminder
                </span>
              </div>
              <div className="mt-[5px] flex justify-center gap-[3px]">
                <span className="h-[3px] w-[9px] rounded-full bg-[#383444]" />
                <span className="size-[3px] rounded-full bg-[#E3E2E6]" />
                <span className="size-[3px] rounded-full bg-[#E3E2E6]" />
              </div>

              <div className="mt-[13px] flex items-center justify-between leading-[14px] font-medium">
                <p className="text-[10px]">Subscriptions</p>
                <p className="text-[7.5px]">View all ›</p>
              </div>
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className="mt-[7px] rounded-[8px] border border-[#EBEAE6] bg-[#F0EFEB] p-[10px]"
                >
                  <p className="text-[9px] leading-[14px] font-medium">{plan.name}</p>
                  <p className="text-[12px] leading-[16px] font-semibold">
                    {plan.price}
                    <span className="text-[7px] font-normal text-[#83838B]"> /mo</span>
                  </p>
                  <p className="mt-[4px] text-[7.5px] leading-[10px] text-[#6C6C75]">{plan.perks}</p>
                  <p className="mt-[5px] rounded-[4px] bg-(--accent) text-center text-[9.5px] leading-[27px] font-medium text-white">
                    Subscribe
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Placeholder = ({ className = "" }: { className?: string }) => (
  <span className={`flex items-center justify-center bg-[#CFCECA] ${className}`}>
    <Image src="/images/icons/Image.png" alt="" width={13} height={13} unoptimized />
  </span>
);

const TwoPhotoPost = () => (
  <div className="mt-[5px] grid h-[187px] grid-cols-[176fr_126fr] grid-rows-2 gap-[2px] overflow-hidden rounded-[10px]">
    <Placeholder className="row-span-2" />
    <Placeholder />
    <Placeholder />
  </div>
);

const Divider = () => <hr className="mt-[11px] mb-[9px] border-[#F3F2F4]" />;

const TimeAgo = ({ children }: { children: string }) => (
  <p className="text-[7.5px] font-normal text-[#6C6C75]">{children}</p>
);

export default WebsitePreview;
