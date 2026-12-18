"use client";
import { useState, type SubmitEvent } from "react";
import { AUTH_SUBMIT } from "./authStyles";
import EmailStepHeader from "./EmailStepHeader";
import FieldError from "./FieldError";
import PasswordInput from "./PasswordInput";

type PasswordStepProps = {
  email: string;
  titleId: string;
  onBack: () => void;
  onForgotPassword: () => void;
  // True when the password matches the account.
  checkPassword: (password: string) => boolean;
  onLogIn: () => void;
};

const PasswordStep = ({
  email,
  titleId,
  onBack,
  onForgotPassword,
  checkPassword,
  onLogIn,
}: PasswordStepProps) => {
  const [password, setPassword] = useState("");
  const [isIncorrect, setIsIncorrect] = useState(false);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (checkPassword(password)) {
      onLogIn();
    } else {
      setIsIncorrect(true);
    }
  };

  return (
    <div className="px-[24px] sm:px-[48px]">
      <EmailStepHeader
        email={email}
        titleId={titleId}
        title="Enter your password"
        description="Welcome back! Enter your password to continue."
        onBack={onBack}
        onEdit={onBack}
      />

      <form onSubmit={handleSubmit} className="mt-[24px]">
        {/* Lets password managers match the password to the account. */}
        <input type="email" autoComplete="username" value={email} readOnly hidden />

        <PasswordInput
          value={password}
          onChange={(value) => {
            setPassword(value);
            setIsIncorrect(false);
          }}
          placeholder="Enter your password"
          autoComplete="current-password"
          isInvalid={isIncorrect}
          describedBy={isIncorrect ? "password-error" : undefined}
        />
        {isIncorrect && (
          <FieldError
            id="password-error"
            message="Incorrect password. Try again or reset it."
            className="mt-[8px]"
          />
        )}

        <button
          type="button"
          onClick={onForgotPassword}
          className="mt-[8px] ml-auto block cursor-pointer text-[16px] leading-[24px] font-semibold text-[#222127] hover:underline"
        >
          Forgot password?
        </button>

        <button type="submit" disabled={!password} className={AUTH_SUBMIT}>
          Log In
        </button>
      </form>
    </div>
  );
};

export default PasswordStep;
