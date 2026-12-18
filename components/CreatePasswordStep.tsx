"use client";
import { useState, type SubmitEvent } from "react";
import { AUTH_SUBMIT } from "./authStyles";
import EmailStepHeader from "./EmailStepHeader";
import FieldError from "./FieldError";
import PasswordInput from "./PasswordInput";

type CreatePasswordStepProps = {
  email: string;
  titleId: string;
  onBack: () => void;
  onCreate: (password: string) => void;
};

const isStrongPassword = (password: string) =>
  password.length >= 8 &&
  /\p{L}/u.test(password) &&
  /\d/.test(password) &&
  /[^\p{L}\d\s]/u.test(password);

const CreatePasswordStep = ({
  email,
  titleId,
  onBack,
  onCreate,
}: CreatePasswordStepProps) => {
  const [password, setPassword] = useState("");
  // Wait until the user leaves the field, so the error isn't shown mid-typing.
  const [isTouched, setIsTouched] = useState(false);

  const isStrong = isStrongPassword(password);
  const hasError = isTouched && password !== "" && !isStrong;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    // The account is created once the profile is filled in.
    onCreate(password);
  };

  return (
    <div className="px-[24px] sm:px-[48px]">
      <EmailStepHeader
        email={email}
        titleId={titleId}
        title="Create a password"
        description="You're creating a new Creators.app account."
        onBack={onBack}
        onEdit={onBack}
      />

      <form onSubmit={handleSubmit} className="mt-[24px]">
        {/* Lets password managers save the password with the account. */}
        <input type="email" autoComplete="username" value={email} readOnly hidden />

        <PasswordInput
          value={password}
          onChange={setPassword}
          placeholder="Create a password"
          autoComplete="new-password"
          describedBy={hasError ? "password-error" : "password-hint"}
          isInvalid={hasError}
          onBlur={() => setIsTouched(password !== "")}
        />
        {hasError ? (
          <FieldError
            id="password-error"
            message="Password must be 8+ characters and include a letter, a number, and a symbol."
            className="mt-[12px]"
          />
        ) : (
          <p
            id="password-hint"
            className="mt-[12px] text-[12.6px] leading-[16px] text-[#71717A]"
          >
            Use 8+ characters with a mix of letters, numbers &amp; symbols.
          </p>
        )}

        <button
          type="submit"
          disabled={!isStrong}
          className={AUTH_SUBMIT}
        >
          Create Account
        </button>
      </form>
    </div>
  );
};

export default CreatePasswordStep;
