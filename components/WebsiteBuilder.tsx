"use client";
import Image from "next/image";
import { DM_Sans, Figtree, Geist, Urbanist } from "next/font/google";
import Link from "next/link";
import { useState } from "react";
import { DASHBOARD_PATH } from "@/lib/demo";
import { useProfile } from "@/lib/profile";
import WebsitePreview from "./WebsitePreview";

const geist = Geist({ subsets: ["latin"] });
const figtree = Figtree({ subsets: ["latin"] });
const dmSans = DM_Sans({ subsets: ["latin"] });
const urbanist = Urbanist({ subsets: ["latin"] });

const COLORS = [
  { name: "Purple", value: "#5B2EFF" },
  { name: "Charcoal", value: "#000000" },
  { name: "Orange", value: "#FF5500" },
  { name: "Red", value: "#EA2A20" },
];

const FONTS = [
  { name: "Geist", className: geist.className },
  { name: "Figtree", className: figtree.className },
  { name: "DM Sans", className: dmSans.className },
  { name: "Urbanist", className: urbanist.className },
];

const CARD =
  "rounded-[16px] border border-[#E8E7EA] bg-white px-[27px] shadow-[0_4px_16px_rgba(0,0,0,0.05)]";
const SECTION_LABEL = "text-[13px] leading-[16px] font-medium text-[#5F5F69]";

const WebsiteBuilder = () => {
  const profile = useProfile();
  const [color, setColor] = useState(COLORS[0]);
  const [font, setFont] = useState(FONTS[0]);

  return (
    <main className="mx-auto w-full max-w-[1440px] bg-white px-[16px] py-[34px] sm:px-[48px]">
      <h1 className="text-center text-[30px] leading-[36px] font-bold text-[#383444]">
        Here&apos;s your website
      </h1>
      <p className="mt-[3px] text-center text-[15px] leading-[20px] text-[#6C6C75]">
        Preview and customize the look — you can always change this later.
      </p>

      <div className="mt-[41px] grid gap-[24px] lg:grid-cols-[minmax(0,804fr)_minmax(0,514fr)]">
        <WebsitePreview
          profile={profile}
          accent={color.value}
          fontClassName={font.className}
        />

        <div className="flex flex-col gap-[14px] lg:pt-[4px]">
          <section className={`${CARD} flex-1 pt-[27px] pb-[32px]`}>
            <h2 className="text-[20px] leading-[28px] font-bold text-[#383444]">
              Make it yours
            </h2>
            <p className="mt-[21px] text-[13px] leading-[20px] text-[#6C6C75]">
              Pick a look for your site. You can change this anytime.
            </p>

            <fieldset>
              <legend className={`${SECTION_LABEL} pt-[22px]`}>Color</legend>
              <div className="mt-[23px] flex gap-[16px]">
                {COLORS.map((option) => (
                  <label
                    key={option.name}
                    className="flex w-[48px] cursor-pointer flex-col items-center"
                  >
                    <input
                      type="radio"
                      name="color"
                      checked={option === color}
                      onChange={() => setColor(option)}
                      className="peer sr-only"
                    />
                    <span className="flex size-[48px] items-center justify-center rounded-full border-2 border-transparent peer-checked:border-[#383444] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#5B2EFF]">
                      <span
                        className="size-[37px] rounded-full"
                        style={{ backgroundColor: option.value }}
                      />
                    </span>
                    <span className="mt-[6px] text-[12px] leading-[16px] text-[#83838B]">
                      {option.name}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className={`${SECTION_LABEL} pt-[22px]`}>Font</legend>
              <div className="mt-[25px] flex flex-col gap-[11px]">
                {FONTS.map((option) => (
                  <label
                    key={option.name}
                    className={`flex h-[44px] cursor-pointer items-center gap-[12px] rounded-[8px] border border-[#E8E7E3] bg-[#F0EFEB] px-[15px] text-[#4F4C59] has-checked:border-2 has-checked:border-[#383444] has-checked:px-[14px] has-checked:shadow-[inset_0_0_0_1px_#FFFFFF] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#5B2EFF] ${option.className}`}
                  >
                    <input
                      type="radio"
                      name="font"
                      checked={option === font}
                      onChange={() => setFont(option)}
                      className="sr-only"
                    />
                    <span aria-hidden="true" className="text-[18px]">
                      Aa
                    </span>
                    <span className="text-[14px]">{option.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </section>

          <ul className={`${CARD} flex flex-col gap-[23px] py-[28px] text-[16px] leading-[20px] text-[#6C6C75]`}>
            <li className="flex gap-[12px]">
              <Image src="/images/icons/Image.png" alt="" width={20} height={20} unoptimized className="size-[20px]" />
              Post exclusive content for your subscribers
            </li>
            <li className="flex gap-[12px]">
              <Image src="/images/icons/CreditCard.png" alt="" width={19} height={19} unoptimized className="mx-[0.5px] size-[19px]" />
              Sell memberships &amp; one-off unlocks
            </li>
            <li className="flex gap-[12px]">
              <Image src="/images/icons/LinkSimple.png" alt="" width={19} height={19} unoptimized className="mx-[0.5px] size-[19px]" />
              Replace every other bio link with this one
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-[43px] flex flex-wrap gap-[16px] text-[16px] font-medium">
        {/* TODO: link this once the next screen is designed. */}
        <button
          type="button"
          className="h-[64px] w-full cursor-pointer rounded-[8px] bg-[#5B2EFF] text-white sm:w-[280px]"
        >
          Complete Building the Website
        </button>
        <Link
          href={DASHBOARD_PATH}
          className="flex h-[64px] items-center justify-center w-full rounded-[8px] border border-[#E8E7EA] bg-[#FAFAF8] text-[#4F4C59] hover:bg-[#F0F0F0] sm:w-[219px]"
        >
          Skip to Dashboard
        </Link>
      </div>
    </main>
  );
};

export default WebsiteBuilder;
