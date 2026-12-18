"use client";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type SubmitEvent,
} from "react";
import { DEMO_OTP } from "@/lib/demo";
import { AUTH_SUBMIT } from "./authStyles";
import { BackButton } from "./EmailStepHeader";
import FieldError from "./FieldError";

type OtpStepProps = {
  phone: string;
  titleId: string;
  onBack: () => void;
  onVerified: () => void;
};

const CODE_LENGTH = DEMO_OTP.length;
const RESEND_SECONDS = 30;
const EMPTY_CODE: string[] = Array(CODE_LENGTH).fill("");

const OtpStep = ({ phone, titleId, onBack, onVerified }: OtpStepProps) => {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const [digits, setDigits] = useState(EMPTY_CODE);
  const [hasError, setHasError] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  const isWaiting = secondsLeft > 0;
  useEffect(() => {
    if (!isWaiting) return;
    const timer = setInterval(() => setSecondsLeft((current) => current - 1), 1000);
    return () => clearInterval(timer);
  }, [isWaiting]);

  const focusInput = (index: number) => {
    inputsRef.current[Math.min(Math.max(index, 0), CODE_LENGTH - 1)]?.focus();
  };

  // Also handles pasting or autofilling the whole code into one box.
  const handleChange = (index: number, value: string) => {
    let entered = value.replace(/\D/g, "");
    if (digits[index] && entered.length === 2) {
      entered = entered.replace(digits[index], "");
    }
    const next = [...digits];
    if (entered === "") {
      next[index] = "";
    } else {
      [...entered].slice(0, CODE_LENGTH - index).forEach((digit, position) => {
        next[index + position] = digit;
      });
      focusInput(index + entered.length);
    }
    setDigits(next);
    setHasError(false);
  };

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusInput(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusInput(index + 1);
    } else if (event.key === "Backspace" && !digits[index] && index > 0) {
      event.preventDefault();
      handleChange(index - 1, "");
      focusInput(index - 1);
    }
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (digits.join("") === DEMO_OTP) {
      onVerified();
    } else {
      setHasError(true);
    }
  };

  const handleResend = () => {
    // UI only: no code is sent, this just restarts the countdown.
    setDigits(EMPTY_CODE);
    setHasError(false);
    setSecondsLeft(RESEND_SECONDS);
    focusInput(0);
  };

  return (
    <div className="px-[24px] sm:px-[48px]">
      <BackButton onClick={onBack} />
      <h2
        id={titleId}
        className="mt-[25px] text-[18px] leading-[28px] font-medium text-[#383444]"
      >
        Enter verification code
      </h2>
      <p className="mt-[4px] text-[16px] leading-[24px] text-[#6C6C75]">
        We sent a 6-digit code to {phone}.
      </p>

      <form onSubmit={handleSubmit} className="mt-[24px]">
        <div
          role="group"
          aria-label="Verification code"
          className="flex justify-between gap-[8px]"
        >
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(element) => {
                inputsRef.current[index] = element;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              autoFocus={index === 0}
              aria-label={`Digit ${index + 1}`}
              aria-invalid={hasError}
              aria-describedby={hasError ? "otp-error" : undefined}
              value={digit}
              onChange={(event) => handleChange(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onFocus={(event) => event.target.select()}
              className="h-[56px] w-full max-w-[56px] min-w-0 rounded-[8px] border border-[#E3E2E6] text-center text-[20px] font-medium text-[#222127] outline-none focus:border-[#A1A1AA] aria-invalid:border-[#E04F4A] aria-invalid:text-[#E04F4A] aria-invalid:focus:border-[#E04F4A]"
            />
          ))}
        </div>
        {hasError && (
          <FieldError
            id="otp-error"
            message="That code didn't match. Try again."
            className="mt-[24px]"
          />
        )}

        <p className="mt-[24px] text-center text-[12.3px] leading-[16px] text-[#71717A]">
          Didn&apos;t get a code?{" "}
          {isWaiting ? (
            <span className="font-medium text-[#383444]">
              Resend in 00:{String(secondsLeft).padStart(2, "0")}
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="cursor-pointer font-medium text-[#383444] hover:underline"
            >
              Resend code
            </button>
          )}
        </p>

        <button
          type="submit"
          disabled={digits.includes("")}
          className={AUTH_SUBMIT}
        >
          Verify
        </button>
      </form>
    </div>
  );
};

export default OtpStep;
