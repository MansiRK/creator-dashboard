import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BookingsView from "@/components/BookingsView";

// Shown only once the browser storage says someone is logged in (see
// RequireAccount in the dashboard layout), so the server render leaves this page
// out on purpose. This skips Next.js checking it for instant navigation.
export const instant = false;

export const metadata: Metadata = {
  title: "Bookings | Creators.app",
};

const AVAILABILITY_PATH = "/dashboard/bookings/availability";
const RING_SIZES = [180, 300, 420];

export default function BookingsPage() {
  return (
    <BookingsView>
      <h1 className="text-[28px] leading-[36px] font-semibold text-[#222127]">
        Bookings
      </h1>
      <p className="mt-[2px] text-[14px] leading-[20px] text-[#6C6C75]">
        Get booked for 1:1 calls by fans and brands.
      </p>

      <section className="relative mt-[20px] flex flex-col overflow-hidden rounded-[24px] bg-[#18171D] text-white xl:h-[404px] xl:flex-row">
        <div className="relative z-10 px-[24px] pt-[40px] sm:px-[56px] xl:pt-[53px]">
          <p className="text-[12px] leading-[16px] font-semibold tracking-[0.13em] text-[#A8A8B0] uppercase">
            Bookings · 1:1 calls
          </p>
          <h2 className="mt-[20px] text-[30px] leading-[36px] font-semibold sm:text-[38px] sm:leading-[46px] xl:max-[84rem]:text-[34px] xl:max-[84rem]:leading-[42px]">
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>
          <p className="mt-[18px] max-w-[525px] xl:max-w-[465px] min-[84rem]:max-w-[525px] text-[16px] leading-[25px] text-[#A8A8B0]">
            Fans book paid video or voice calls with you. Brands book calls to
            talk collabs. You set the hours and prices — and approve every
            request.
          </p>
          <Link
            href={AVAILABILITY_PATH}
            className="mt-[18px] flex h-[48px] w-fit items-center gap-[8px] rounded-[12px] bg-white px-[22px] text-[15.5px] font-semibold text-[#222127] hover:bg-[#F0F0F0]"
          >
            Set up bookings
            <Image src="/images/icons/ArrowUpRight.png" alt="" width={16} height={16} unoptimized />
          </Link>
          <p className="mt-[18px] text-[13px] leading-[18px] text-[#83838B]">
            Takes about 3 minutes. Nothing goes live until you share your link.
          </p>
        </div>

        <BookingIllustration />
      </section>

      <section className="mt-[22px] overflow-hidden rounded-[20px] border border-[#E8E8EC]">
        <div className="flex flex-wrap items-center justify-between gap-[8px] border-b border-[#E8E8EC] px-[28px] py-[18px] text-[12px] leading-[17px] font-medium text-[#5F5F69]">
          <h2 className="font-semibold tracking-[0.11em] uppercase">
            Get started · 2 steps + 2 optional
          </h2>
          <p className="flex items-center gap-[4px] text-[13px]">
            <span className="h-[3px] w-[28px] rounded-full bg-[#DEDEE6]" />
            <span className="mr-[6px] h-[3px] w-[28px] rounded-full bg-[#DEDEE6]" />
            0 of 2 done
          </p>
        </div>

        <ol className="grid md:grid-cols-2">
          <li className="border-b border-[#E8E8EC] px-[28px] pt-[24px] pb-[28px] md:border-r md:border-b-0">
            <StepNumber>1</StepNumber>
            <h3 className="mt-[10px] text-[17px] leading-[24px] font-semibold text-[#222127]">
              Set your hours &amp; prices
            </h3>
            <p className="mt-[8px] text-[14px] leading-[22px] text-[#6C6C75]">
              Pick when people can book you and what each call costs — all on one
              page.
            </p>
            <Link
              href={AVAILABILITY_PATH}
              className="mt-[23px] flex h-[34px] w-fit items-center gap-[8px] rounded-[10px] bg-[#18171D] px-[15px] text-[13px] font-semibold text-white"
            >
              <Image src="/images/icons/Calendar.png" alt="" width={14} height={14} unoptimized />
              Set hours &amp; prices
            </Link>
          </li>
          <li className="px-[28px] pt-[24px] pb-[28px]">
            <StepNumber>2</StepNumber>
            <h3 className="mt-[10px] flex flex-wrap items-center gap-x-[10px] text-[17px] leading-[24px] font-semibold text-[#222127]">
              Let AI take brand calls
              <span className="rounded-full bg-[#F4F5FA] px-[9px] text-[11.5px] leading-[22px] font-medium text-[#5F5F69]">
                Optional
              </span>
            </h3>
            <p className="mt-[8px] text-[14px] leading-[22px] text-[#6C6C75]">
              Your AI agent talks in your voice, finds out budget and timeline, and
              sends you a summary.
            </p>
          </li>
        </ol>
      </section>
    </BookingsView>
  );
}

const StepNumber = ({ children }: { children: string }) => (
  <span
    aria-hidden="true"
    className="flex size-[30px] items-center justify-center rounded-[8px] bg-[#F4F5FA] text-[13px] font-medium text-[#383444]"
  >
    {children}
  </span>
);

// Decorative: a sample booking request, not a real one.
const BookingIllustration = () => (
  <div
    aria-hidden="true"
    className="relative mx-auto h-[280px] w-[300px] xl:absolute xl:top-1/2 xl:right-[36px] xl:-translate-y-1/2"
  >
    {RING_SIZES.map((size) => (
      <span
        key={size}
        className="absolute top-1/2 left-1/2 -translate-1/2 rounded-full border border-white/10"
        style={{ width: size, height: size }}
      />
    ))}

    <div className="absolute top-[66px] left-[-42px] w-[260px] rotate-[2.7deg] rounded-[14px] bg-white p-[16px] text-[#222127] shadow-[0_12px_32px_rgba(0,0,0,0.35)] max-xl:left-[20px]">
      <div className="flex items-center">
        <span className="flex size-[24px] shrink-0 items-center justify-center rounded-full bg-[#F4F5FA] text-[9px] font-semibold">
          P
        </span>
        <span className="ml-[8px]">
          <span className="block text-[13px] leading-[16px] font-semibold">Priya Sharma</span>
          <span className="block text-[11px] leading-[16px] whitespace-nowrap text-[#83838B]">
            Video · 30 min · Thu 4:00 PM
          </span>
        </span>
        <span className="ml-auto text-[14px] font-semibold">₹1,500</span>
      </div>
      <div className="mt-[10px] flex gap-[6px] text-center text-[13px] leading-[33px] font-semibold">
        <span className="flex-1 rounded-[10px] border border-[#E8E8EC]">Decline</span>
        <span className="flex-1 rounded-[10px] border border-[#18171D] bg-[#18171D] text-white">Accept</span>
      </div>
    </div>

    <span className="absolute top-[199px] left-1/2 flex h-[27px] w-max -translate-x-1/2 items-center gap-[5px] rounded-full bg-white px-[10px] text-[11px] font-semibold text-[#222127]">
      <Image src="/images/icons/Handshake.png" alt="" width={13} height={13} unoptimized />
      Nike wants a collab call
    </span>
  </div>
);
