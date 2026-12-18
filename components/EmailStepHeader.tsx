type EmailStepHeaderProps = {
  email: string;
  titleId: string;
  title: string;
  description: string;
  onBack: () => void;
  onEdit: () => void;
};

const EmailStepHeader = ({
  email,
  titleId,
  title,
  description,
  onBack,
  onEdit,
}: EmailStepHeaderProps) => (
  <>
    <BackButton onClick={onBack} />

    <div className="flex h-[56px] items-center justify-between gap-[16px] rounded-[8px] bg-[#F1F0EC] px-[16px] pt-[2px] text-[16px]">
      <span className="truncate text-[#4F4C59]">{email}</span>
      <button
        type="button"
        onClick={onEdit}
        aria-label="Edit email"
        className="cursor-pointer font-semibold text-[#222127] hover:underline"
      >
        Edit
      </button>
    </div>

    <h2
      id={titleId}
      className="mt-[24px] text-[18px] leading-[28px] font-medium text-[#383444]"
    >
      {title}
    </h2>
    <p className="mt-[4px] text-[16px] leading-[24px] wrap-anywhere text-[#6C6C75]">
      {description}
    </p>
  </>
);

export const BackButton = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label="Back"
    className="mb-[24px] block cursor-pointer text-[#71717A] hover:text-[#383444]"
  >
    <BackIcon />
  </button>
);

// Phosphor "ArrowLeft", the icon set used in the design.
const BackIcon = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 256 256" fill="currentColor">
    <path d="M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z" />
  </svg>
);

export default EmailStepHeader;
