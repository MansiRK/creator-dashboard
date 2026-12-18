"use client";
import SignupModal, { type AuthMode } from "@/components/SignupModal";
import Link from "next/link";
import {useState} from "react";

export default function Home() {

  const [authMode, setAuthMode] = useState<AuthMode | null>(null);

  return (
    <>

     <div className="landing-page">
        <nav className="landing-navbar flex flex-wrap justify-between items-center gap-y-[12px] py-[16px] px-[16px] sm:px-[24px] bg-[#F5F5F5]">
            <div className="landing-logo w-[110px] h-[24px] shrink-0 bg-[#BFBFBF]">

            </div>
            <div className="landing-nav-links bg-[#FFFFFF] hidden md:block">
                <ul className="flex gap-[32px]">
                    <li className="nav-item m-0 p-0"><Link href="#" className="text-[#737373] text-[14px]">Nav 1</Link></li>
                    <li className="nav-item m-0 p-0"><Link href="#" className="text-[#737373] text-[14px]">Nav 2</Link></li>
                    <li className="nav-item m-0 p-0"><Link href="#" className="text-[#737373] text-[14px]">Nav 3</Link></li>
                    <li className="nav-item m-0 p-0"><Link href="#" className="text-[#737373] text-[14px]">Nav 4</Link></li>

                </ul>
            </div>

            <div className="landing-nav-buttons flex items-center justify-between">
                <button onClick={() => setAuthMode("signin")} className="text-[14px] text-[#000100] px-3 sm:px-4 py-2 rounded">Sign In</button>
                <button onClick={() => setAuthMode("signup")} className="bg-[#1E1E1E] text-[#FFFFFF] text-[14px] rounded-[4px] px-[12px] sm:px-[16px] py-[8px] whitespace-nowrap rounded">Join as a Creator</button>
            </div>
        </nav>

        <div className="landing-hero-section bg-[#FAFAFA] flex flex-col justify-between items-center gap-[20px] px-[16px] py-[56px] sm:px-[24px] sm:py-[96px]">
            <div className="landing-hero-text">
              <h6 className="text-[12px] font-[400] tracking-[1.2] text-[#8C8C8C] text-center mb-4">PLACEHOLDER EYEBROW TEXT</h6>
              
                <h1 className="text-[32px] leading-[40px] sm:text-[48px] sm:leading-[58px] max-w-[760px] mx-auto font-bold text-[#333333] text-center pb-[10px] mb-[16px]">Lo-Fi Dummy Headline Goes Here</h1>
               
                <p className="text-[16px] sm:text-[18px] font-[400] text-[#737373] text-center max-w-[560px] mx-auto leading-[22px]">
                    Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.
                </p>

                <div className="landing-hero-buttons mt-[24px] flex flex-wrap justify-center gap-[12px] sm:gap-[16px]">
                    <Link href="#" className="bg-[#4D4D4D] text-[#FFFFFF] text-[14px] px-[24px] py-[10px] rounded-[4px]">Get Started</Link>
                    <Link href="#" className="bg-transparent border border-[#B3B3B3] text-[#4D4D4D] text-[14px] px-[24px] py-[10px] rounded-[4px]">Learn More</Link>

                </div>
            </div>


            <div className="landing-hero-image w-full max-w-[1000px] aspect-[1000/460] bg-[#D9D9D9] flex justify-center items-center">
              <p className="text-[#8C8C8C] text-[14px] uppercase">IMAGE PLACEHOLDER</p>

            </div>
        </div>
    </div>

    {authMode && (
      <SignupModal onClose={() => setAuthMode(null)} />
)}
    </>
   
  );
}
