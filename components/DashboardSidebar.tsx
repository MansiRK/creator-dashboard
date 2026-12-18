"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useProfile } from "@/lib/profile";

type NavItem = {
  label: string;
  // Missing while there is no image for it in /images/icons.
  icon?: string;
  // Missing until the page is built.
  href?: string;
  badge?: number;
};

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Overview",
    items: [
      { label: "Home", icon: "House" },
      { label: "Bookings", icon: "Calendar-gray", href: "/dashboard/bookings" },
      { label: "Messages", icon: "ChatCircleDots" },
      { label: "Analytics" },
    ],
  },
  {
    title: "Main",
    items: [
      { label: "Brands & Work", icon: "Handshake", badge: 3 },
      { label: "DM Automation", icon: "Lightning" },
      { label: "Scheduling Posts", icon: "Images" },
    ],
  },
  {
    title: "More",
    items: [
      { label: "Wallet & Earnings", icon: "Wallet" },
      { label: "Learn & Earn", icon: "BookOpen" },
    ],
  },
];

const ROW =
  "flex h-[44px] w-full cursor-pointer items-center gap-[10px] rounded-[10px] border px-[10px] text-left text-[16px] text-[#383444]";
const GROUP_TITLE =
  "text-[12px] leading-[16px] tracking-[0.02em] text-[#6C6C75] uppercase";
const CARD =
  "flex w-full cursor-pointer items-center rounded-[12px] border border-[#E8E8EE] bg-white px-[11px] text-left";

const getInitials = (firstName: string, lastName: string) =>
  `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

const DashboardSidebar = () => {
  const pathname = usePathname();
  const profile = useProfile();
  const [isOpen, setIsOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  // Close the mobile menu when the page changes.
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setIsOpen(false);
  }

  // While the menu is open on small screens: Escape closes it and the page
  // behind it does not scroll.
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    const handleResize = () => {
      if (window.matchMedia("(min-width: 64rem)").matches) setIsOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Without a profile, show the sample people from the design.
  const initials = profile
    ? getInitials(profile.firstName, profile.lastName)
    : null;
  const name = profile ? `${profile.firstName} ${profile.lastName}` : "Karina Dang";
  const contact = profile ? profile.contact : "karinadang.design@gmail.com";

  return (
    <>
      {/* Small screens: a top bar, and the sidebar slides in over the page. */}
      <header className="sticky top-0 z-40 flex items-center gap-[8px] border-b border-[#E3E4EA] bg-[#F4F5FA] px-[16px] py-[12px] sm:px-[20px] lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-expanded={isOpen}
          aria-controls="dashboard-menu"
          aria-label="Open menu"
          className="ml-auto flex size-[40px] cursor-pointer items-center justify-center rounded-[10px] border border-[#E3E4EA] bg-white"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" stroke="#383444" strokeWidth="1.5" strokeLinecap="round">
            <path d="M2.5 4.5h13M2.5 9h13M2.5 13.5h13" />
          </svg>
        </button>
      </header>

      <div
        aria-hidden="true"
        onClick={() => setIsOpen(false)}
        className={`fixed inset-0 z-40 bg-[#18171D]/40 transition-opacity lg:hidden ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        id="dashboard-menu"
        aria-label="Menu"
        className={`flex flex-col bg-[#F4F5FA] max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:w-[min(300px,85vw)] max-lg:overflow-y-auto max-lg:shadow-[0_0_32px_rgba(24,23,29,0.2)] max-lg:transition-[translate,visibility] lg:sticky lg:top-0 lg:h-dvh lg:w-[266px] lg:shrink-0 lg:overflow-y-auto lg:border-r lg:border-[#E3E4EA] ${
          isOpen ? "" : "max-lg:invisible max-lg:-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-[8px] px-[20px] pt-[20px] lg:pt-[26px]">
          <Logo />
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close menu"
            className="ml-auto flex size-[36px] cursor-pointer items-center justify-center rounded-[10px] hover:bg-white lg:hidden"
          >
            <Image src="/images/icons/%E2%9C%95.png" alt="" width={12} height={12} unoptimized />
          </button>
        </div>

        <div className="flex flex-1 flex-col px-[20px] pb-[22px]">
          <p className={`${GROUP_TITLE} mt-[23px]`}>Your website</p>
          <Link href="/website" onClick={() => setIsOpen(false)} className={`${CARD} mt-[14px] h-[56px] shrink-0`}>
            <Avatar initials={initials ?? "AK"} />
            <span className="ml-[12px] truncate text-[13.5px] text-[#383444]">
              creators.app/{profile?.username ?? "aanya"}
            </span>
            <Caret className="ml-auto -rotate-90" />
          </Link>

          <nav aria-label="Dashboard" className="mt-[2px] mb-[24px]">
            {NAV_GROUPS.map((group) => (
              <div key={group.title}>
                <p className={`${GROUP_TITLE} mt-[22px] mb-[8px] pl-[10px]`}>
                  {group.title}
                </p>
                {group.items.map((item) => {
                  const content = (
                    <>
                      {item.icon ? (
                        <Image src={`/images/icons/${item.icon}.png`} alt="" width={16} height={16} unoptimized />
                      ) : (
                        <AnalyticsIcon />
                      )}
                      {item.label}
                      {item.badge && (
                        <span className="ml-auto flex size-[18px] items-center justify-center rounded-full bg-[#E5484D] text-[11px] font-medium text-white">
                          {item.badge}
                        </span>
                      )}
                    </>
                  );
                  if (!item.href) {
                    return (
                      <button
                        key={item.label}
                        type="button"
                        className={`${ROW} border-transparent hover:bg-white/60`}
                      >
                        {content}
                      </button>
                    );
                  }
                  // Pages inside a section keep its item highlighted.
                  const isActive = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setIsOpen(false)}
                      className={`${ROW} ${
                        isActive
                          ? "border-[#E8E8EE] bg-white"
                          : "border-transparent hover:bg-white/60"
                      }`}
                    >
                      {content}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          <button type="button" className={`${CARD} mt-auto h-[64px] shrink-0 max-lg:mt-[24px]`}>
            <Avatar initials={initials ?? "KD"} />
            <span className="ml-[12px] min-w-0 flex-1">
              <span className="block truncate text-[14px] leading-[20px] font-medium text-[#383444]">
                {name}
              </span>
              <span className="mt-[3px] block truncate text-[12px] leading-[16px] text-[#83838B]">
                {contact}
              </span>
            </span>
            <span className="ml-[12px] flex flex-col gap-[6px]">
              <Caret className="rotate-180" />
              <Caret />
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};

const Logo = () => (
  <>
    <span className="size-[24px] shrink-0 rounded-[6px] bg-[#18171D]" />
    <span className="text-[16px] leading-[24px] font-semibold text-[#383444]">
      Creators.app
    </span>
  </>
);

const Avatar = ({ initials }: { initials: string }) => (
  <span className="flex size-[32px] shrink-0 items-center justify-center rounded-full bg-[#2A2A2A] text-[12px] font-medium text-white">
    {initials}
  </span>
);

const Caret = ({ className = "" }: { className?: string }) => (
  <Image src="/images/icons/CaretDown.png" alt="" width={12} height={12} unoptimized className={`shrink-0 ${className}`} />
);

const AnalyticsIcon = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#6C6C75" strokeLinejoin="round" className="shrink-0">
    <path d="M1.5 13.5h13M2.5 13.5V9h3.5M6 13.5V5.5h3.5M9.5 13.5v-11h4v11" />
  </svg>
);

export default DashboardSidebar;
