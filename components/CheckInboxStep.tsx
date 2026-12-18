import { AUTH_SUBMIT } from "./authStyles";
import EmailStepHeader from "./EmailStepHeader";

type CheckInboxStepProps = {
  email: string;
  titleId: string;
  onBack: () => void;
  onEdit: () => void;
  onLogIn: () => void;
  onResend: () => void;
};

const CheckInboxStep = ({
  email,
  titleId,
  onBack,
  onEdit,
  onLogIn,
  onResend,
}: CheckInboxStepProps) => (
  <div className="px-[24px] sm:px-[48px]">
    <EmailStepHeader
      email={email}
      titleId={titleId}
      title="Check your inbox"
      description={`We've sent a password reset link to ${email}.`}
      onBack={onBack}
      onEdit={onEdit}
    />
    <button type="button" autoFocus onClick={onLogIn} className={AUTH_SUBMIT}>
      Back to Log In
    </button>
    <p className="mt-[24px] text-[13px] leading-[20px] text-[#71717A]">
      Didn&apos;t get it?{" "}
      <button
        type="button"
        onClick={onResend}
        className="cursor-pointer hover:underline"
      >
        Resend link
      </button>
    </p>
  </div>
);

export default CheckInboxStep;
