import Image from "next/image";

type FieldErrorProps = {
  id: string;
  message: string;
  className?: string;
};

const FieldError = ({ id, message, className = "" }: FieldErrorProps) => (
  <p
    id={id}
    role="alert"
    className={`flex items-start gap-[6px] text-[12.5px] leading-[16px] text-[#E04F4A] sm:whitespace-nowrap ${className}`}
  >
    <Image
      src="/images/icons/Warning.png"
      alt=""
      width={14}
      height={14}
      unoptimized
      className="mt-px shrink-0"
    />
    {message}
  </p>
);

export default FieldError;
