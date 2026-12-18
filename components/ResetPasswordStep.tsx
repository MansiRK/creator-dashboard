import { AUTH_SUBMIT } from "./authStyles";
import EmailStepHeader from "./EmailStepHeader";

type ResetPasswordStepProps = {
  email: string;
  titleId: string;
  onBack: () => void;
  onEdit: () => void;
  onSend: () => void;
};

const ResetPasswordStep = ({
  email,
  titleId,
  onBack,
  onEdit,
  onSend,
}: ResetPasswordStepProps) => (
  <div className="px-[24px] sm:px-[48px]">
    <EmailStepHeader
      email={email}
      titleId={titleId}
      title="Reset your password"
      description="We'll send a reset link to the email above."
      onBack={onBack}
      onEdit={onEdit}
    />
    {/* UI only: no email is sent, this just moves to the next screen. */}
    <button type="button" autoFocus onClick={onSend} className={AUTH_SUBMIT}>
      Send Reset Link
    </button>
  </div>
);

export default ResetPasswordStep;
