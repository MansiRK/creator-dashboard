"use client";
import { useState } from "react";
import { AUTH_INPUT } from "./authStyles";

type PasswordInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete: "current-password" | "new-password";
  describedBy?: string;
  isInvalid?: boolean;
  onBlur?: () => void;
};

const PasswordInput = ({
  value,
  onChange,
  placeholder,
  autoComplete,
  describedBy,
  isInvalid = false,
  onBlur,
}: PasswordInputProps) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <input
        type={isVisible ? "text" : "password"}
        autoComplete={autoComplete}
        autoFocus
        aria-label="Password"
        aria-describedby={describedBy}
        aria-invalid={isInvalid}
        onBlur={onBlur}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${AUTH_INPUT} pr-[52px]`}
      />
      <button
        type="button"
        onClick={() => setIsVisible(!isVisible)}
        aria-label={isVisible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 flex w-[50px] cursor-pointer items-center justify-center text-[#52525B] hover:text-[#27272A]"
      >
        <EyeIcon isCrossed={isVisible} />
      </button>
    </div>
  );
};

// Phosphor "Eye", the icon set used in the design.
const EyeIcon = ({ isCrossed }: { isCrossed: boolean }) => (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 256 256" fill="currentColor">
    <path d="M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z" />
    {isCrossed && <path d="M48 40l160 176" stroke="currentColor" strokeWidth="16" strokeLinecap="round" />}
  </svg>
);

export default PasswordInput;
