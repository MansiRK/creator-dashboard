"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import { DASHBOARD_PATH } from "@/lib/demo";
import { findAccount, logIn, type Account } from "@/lib/store";
import { AUTH_INPUT, AUTH_SUBMIT } from "./authStyles";
import CheckInboxStep from "./CheckInboxStep";
import CreatePasswordStep from "./CreatePasswordStep";
import FieldError from "./FieldError";
import OtpStep from "./OtpStep";
import PasswordStep from "./PasswordStep";
import ProfileStep from "./ProfileStep";
import ResetPasswordStep from "./ResetPasswordStep";

type AuthType = "email" | "mobile";
type Step = "contact" | "password" | "create" | "reset" | "inbox" | "otp" | "profile";

export type AuthMode = "signin" | "signup";

type SignupModalProps = {
  onClose: () => void;
};

const FIELDS = {
  email: {
    label: "Email",
    type: "email",
    autoComplete: "email",
    placeholder: "you@email.com",
    submit: "Continue with Email",
    switchTo: "Use Mobile Number",
    switchIcon: "/images/icons/DeviceMobile.png",
    getError: (value: string) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
        ? null
        : "Please enter a valid email address.",
  },
  mobile: {
    label: "Mobile Number",
    type: "tel",
    autoComplete: "tel",
    placeholder: "+91 98765 43210",
    submit: "Continue with Mobile",
    switchTo: "Use Email",
    switchIcon: "/images/icons/Envelope.png",
    getError: (value: string) => getMobileError(value),
  },
} as const;

const PHONE_DIGITS = 10;

// A mobile number is "+", a 1–3 digit country code, then 10 digits, like
// "+91 98765 43210". Returns what is wrong, or null when it is valid.
const getMobileError = (value: string) => {
  const number = value.trim();
  if (!number.startsWith("+")) {
    return "Add your country code, starting with + (for example +91).";
  }
  if (!/^\+[\d\s-]+$/.test(number)) {
    return "Use only numbers, spaces and dashes.";
  }
  // With a space or dash after the code, everything after it is the number.
  // Without one, the last 10 digits are the number.
  const split = number.match(/^\+(\d+)[\s-]+(.*)$/);
  const allDigits = number.replace(/\D/g, "");
  const code = split ? split[1] : allDigits.slice(0, -PHONE_DIGITS);
  const digits = split ? split[2].replace(/\D/g, "").length : PHONE_DIGITS;

  if (split && code.length > 3) {
    return "Country codes are 1 to 3 digits, like +91 or +1.";
  }
  if (code.length < 1 || code.length > 3) {
    return `${allDigits.length > PHONE_DIGITS ? "That’s too many" : "That’s too few"} digits. Enter your country code and a ${PHONE_DIGITS}-digit number, like +91 98765 43210.`;
  }
  if (digits < PHONE_DIGITS) {
    return `Your mobile number has ${digits} ${digits === 1 ? "digit" : "digits"}. It needs ${PHONE_DIGITS}.`;
  }
  if (digits > PHONE_DIGITS) {
    return `Your mobile number has ${digits} digits. It needs exactly ${PHONE_DIGITS}.`;
  }
  return null;
};

const SOCIAL_BUTTON =
  "flex h-[43px] w-full items-center justify-center gap-[10px] rounded-[10px] border border-[#E3E2E6] bg-[#FAFAF8] text-[16px] font-semibold text-[#383444] hover:bg-[#F0F0F0]";

const SignupModal = ({ onClose }: SignupModalProps) => {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isBackdropPressRef = useRef(false);
  const [authType, setAuthType] = useState<AuthType>("email");
  const [step, setStep] = useState<Step>("contact");
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  // The account for the email or number entered, if it already exists.
  const [account, setAccount] = useState<Account | null>(null);
  // Kept until the profile is filled in and the account is created.
  const [newPassword, setNewPassword] = useState<string | null>(null);

  const field = FIELDS[authType];
  const email = value.trim();
  const isProfile = step === "profile";

  // showModal() provides the focus trap, Escape to close and the backdrop.
  useEffect(() => {
    dialogRef.current?.showModal();
    // showModal() focuses the first button, so move focus to the field.
    inputRef.current?.focus();
  }, []);

  const handleLogIn = (id: string) => {
    logIn(id);
    router.push(DASHBOARD_PATH);
  };

  // A new number fills in a profile; a known one goes to the dashboard.
  const handleVerified = () => {
    if (account) handleLogIn(account.id);
    else setStep("profile");
  };

  const switchAuthType = () => {
    setAuthType(authType === "email" ? "mobile" : "email");
    setValue("");
    setError(null);
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fieldError = field.getError(value);
    if (fieldError) {
      setError(fieldError);
      inputRef.current?.focus();
      return;
    }
    // Whichever button opened the popup, a known email logs in and a new
    // one creates an account.
    const existing = findAccount(value) ?? null;
    setAccount(existing);
    setStep(authType === "mobile" ? "otp" : existing ? "password" : "create");
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      // The dialog has no padding, so it is only the target for the backdrop.
      // Close on a full click that starts and ends there. Closing on the press
      // would let the release click whatever is under the backdrop.
      onPointerDown={(event) => {
        isBackdropPressRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (isBackdropPressRef.current && event.target === event.currentTarget) {
          event.currentTarget.close();
        }
        isBackdropPressRef.current = false;
      }}
      aria-labelledby="signup-title"
      className={`m-auto w-[calc(100%-32px)] border border-[#E5E5E5] bg-white shadow-[0_4px_16px_rgba(0,0,0,0.10)] ${
        isProfile
          ? "max-w-[440px] rounded-[16px] font-[family-name:var(--font-inter)]"
          : "max-w-[560px] rounded-[24px] font-[family-name:var(--font-geist)]"
      } ${
        step === "contact"
          ? "backdrop:bg-white/80 backdrop:backdrop-blur-[3px]"
          : "backdrop:bg-white/50 backdrop:backdrop-blur-[8px]"
      }`}
    >
      <div className={isProfile ? "" : "py-[32px] sm:py-[48px]"}>
        {isProfile ? (
          <ProfileStep contact={value.trim()} password={newPassword} titleId="signup-title" />
        ) : step === "otp" ? (
          <OtpStep
            phone={value.trim()}
            titleId="signup-title"
            onBack={() => setStep("contact")}
            onVerified={handleVerified}
          />
        ) : step === "create" ? (
          <CreatePasswordStep
            email={email}
            titleId="signup-title"
            onBack={() => setStep("contact")}
            onCreate={(password) => {
              setNewPassword(password);
              setStep("profile");
            }}
          />
        ) : step === "password" ? (
          <PasswordStep
            email={email}
            titleId="signup-title"
            onBack={() => setStep("contact")}
            onForgotPassword={() => setStep("inbox")}
            checkPassword={(password) => account?.password === password}
            onLogIn={() => account && handleLogIn(account.id)}
          />
        ) : step === "reset" ? (
          <ResetPasswordStep
            email={email}
            titleId="signup-title"
            onBack={() => setStep("inbox")}
            onEdit={() => setStep("contact")}
            onSend={() => setStep("inbox")}
          />
        ) : step === "inbox" ? (
          <CheckInboxStep
            email={email}
            titleId="signup-title"
            onBack={() => setStep("password")}
            onEdit={() => setStep("contact")}
            onLogIn={() => setStep("password")}
            onResend={() => setStep("reset")}
          />
        ) : (
          <>
            <div className="px-[24px] sm:px-[48px]">
              <Image
                src="/images/icons/profile-dummy.png"
                alt=""
                width={72}
                height={72}
                loading="eager"
                className="mx-auto mb-[24px] rounded-full"
              />

              <h2
                id="signup-title"
                className="text-center text-[20px] leading-[28px] font-semibold text-[#383444]"
              >
                Welcome to Creators.app
              </h2>
              <p className="mt-[4px] text-center text-[16px] leading-[24px] text-[#6C6C75]">
                Please sign in or sign up below.
              </p>

              <form noValidate onSubmit={handleSubmit} className="mt-[24px]">
                <div className="flex items-center justify-between text-[16px] leading-[24px] font-semibold">
                  <label htmlFor="signup-contact" className="text-[#383444]">
                    {field.label}
                  </label>
                  <button
                    type="button"
                    onClick={switchAuthType}
                    className="flex cursor-pointer items-center gap-[6px] text-[#5F5F69] hover:text-[#383444]"
                  >
                    <Image src={field.switchIcon} alt="" width={16} height={16} unoptimized />
                    {field.switchTo}
                  </button>
                </div>

                <input
                  key={authType}
                  ref={inputRef}
                  id="signup-contact"
                  type={field.type}
                  autoComplete={field.autoComplete}
                  autoFocus
                  placeholder={field.placeholder}
                  value={value}
                  onChange={(event) => {
                    setValue(event.target.value);
                    setError(null);
                  }}
                  aria-invalid={error !== null}
                  aria-describedby={error ? "contact-error" : undefined}
                  className={`${AUTH_INPUT} mt-[23px]`}
                />
                {error && (
                  <FieldError
                    id="contact-error"
                    message={error}
                    className="mt-[24px]"
                  />
                )}

                <button
                  type="submit"
                  disabled={!value.trim()}
                  className={AUTH_SUBMIT}
                >
                  {field.submit}
                </button>
              </form>
            </div>

            {authType === "email" && (
              <>
                <hr className="my-[32px] border-[#EEEEEE]" />

                <div className="flex flex-col gap-[12px] px-[24px] sm:px-[48px]">
                  {/* TODO: connect these to the Google and Apple OAuth flows. */}
                  <button type="button" className={`${SOCIAL_BUTTON} cursor-pointer`}>
                    <Image src="/images/icons/google.png" alt="" width={20} height={20} unoptimized />
                    Sign in with Google
                  </button>
                  <button type="button" className={`${SOCIAL_BUTTON} cursor-pointer`}>
                    <Image src="/images/icons/apple.png" alt="" width={17} height={20} unoptimized className="mx-[1.5px]" />
                    Sign in with Apple
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </dialog>
  );
};

export default SignupModal;
